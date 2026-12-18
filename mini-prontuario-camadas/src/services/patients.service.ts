import { openSync, readSync, closeSync, unlinkSync } from "node:fs";
import { basename, join } from "node:path";
import { db } from "../database.ts";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnprocessableEntityError,
} from "../errors/HttpError.ts";
import type { CreatePatientInput } from "../validation/patients.schemas.ts";

export interface PatientRow {
  id: number;
  name: string;
  birth_date: string;
  national_id: string;
  active: number;
  photo_path: string | null;
  encounter_count?: number;
}

export interface PatientJson {
  id: number;
  name: string;
  birthDate: string;
  nationalId: string;
  active: boolean;
  photoUrl: string | null;
  encounterCount: number;
}

function toPatientJson(row: PatientRow): PatientJson {
  return {
    id: row.id,
    name: row.name,
    birthDate: row.birth_date,
    nationalId: row.national_id,
    active: row.active === 1,
    photoUrl: row.photo_path,
    encounterCount: Number(row.encounter_count ?? 0),
  };
}

function parsePositiveId(raw: string): number {
  if (!/^\d+$/.test(raw)) {
    throw new BadRequestError("ID de paciente inválido.");
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new BadRequestError("ID de paciente inválido.");
  }
  return value;
}

function findPatientRowById(id: number): PatientRow | undefined {
  return db
    .prepare(
      `SELECT p.id, p.name, p.birth_date, p.national_id, p.active, p.photo_path,
              COUNT(e.id) AS encounter_count
         FROM patients p
         LEFT JOIN encounters e ON e.patient_id = p.id
        WHERE p.id = ?
        GROUP BY p.id`
    )
    .get(id) as PatientRow | undefined;
}

function hasValidImageSignature(filePath: string, mimetype: string): boolean {
  const header = Buffer.alloc(8);
  const fd = openSync(filePath, "r");
  try {
    const bytesRead = readSync(fd, header, 0, 8, 0);
    if (bytesRead < 4) return false;
  } finally {
    closeSync(fd);
  }

  if (mimetype === "image/jpeg") {
    return header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  }
  if (mimetype === "image/png") {
    return (
      header[0] === 0x89 &&
      header[1] === 0x50 &&
      header[2] === 0x4e &&
      header[3] === 0x47 &&
      header[4] === 0x0d &&
      header[5] === 0x0a &&
      header[6] === 0x1a &&
      header[7] === 0x0a
    );
  }
  return false;
}

function safeUnlink(filePath: string): void {
  try {
    unlinkSync(filePath);
  } catch {
    // Arquivo ja removido
  }
}

export function listPatients(): PatientJson[] {
  const rows = db
    .prepare(
      `SELECT p.id, p.name, p.birth_date, p.national_id, p.active, p.photo_path,
              COUNT(e.id) AS encounter_count
         FROM patients p
         LEFT JOIN encounters e ON e.patient_id = p.id
        GROUP BY p.id
        ORDER BY p.name`
    )
    .all() as PatientRow[];

  return rows.map(toPatientJson);
}

export function getPatientById(rawId: string): PatientJson {
  const id = parsePositiveId(rawId);
  const row = findPatientRowById(id);
  if (!row) {
    throw new NotFoundError("Paciente não encontrado.");
  }
  return toPatientJson(row);
}

export function createPatient(input: CreatePatientInput): PatientJson {
  const duplicate = db
    .prepare("SELECT id FROM patients WHERE national_id = ?")
    .get(input.nationalId);

  if (duplicate) {
    throw new ConflictError("Já existe um paciente cadastrado com este número de CNS.");
  }

  const result = db
    .prepare(
      `INSERT INTO patients (name, birth_date, national_id, active)
       VALUES (?, ?, ?, 1)`
    )
    .run(input.name, input.birthDate, input.nationalId);

  const created = findPatientRowById(Number(result.lastInsertRowid))!;
  return toPatientJson(created);
}

export function updatePatientPhoto(
  rawId: string,
  file: Express.Multer.File | undefined
): PatientJson {
  let id: number;
  try {
    id = parsePositiveId(rawId);
  } catch (err) {
    if (file) safeUnlink(file.path);
    throw err;
  }

  const existing = findPatientRowById(id);
  if (!existing) {
    if (file) safeUnlink(file.path);
    throw new NotFoundError("Paciente não encontrado.");
  }

  if (!file) {
    throw new UnprocessableEntityError("Nenhum arquivo de foto foi enviado.");
  }

  if (!hasValidImageSignature(file.path, file.mimetype)) {
    safeUnlink(file.path);
    throw new UnprocessableEntityError(
      "O conteúdo do arquivo não corresponde a uma imagem JPEG ou PNG válida."
    );
  }

  const photoPath = `/uploads/${file.filename}`;
  db.prepare("UPDATE patients SET photo_path = ? WHERE id = ?").run(photoPath, id);

  if (existing.photo_path) {
    safeUnlink(join("uploads", basename(existing.photo_path)));
  }

  const updated = findPatientRowById(id)!;
  return toPatientJson(updated);
}
