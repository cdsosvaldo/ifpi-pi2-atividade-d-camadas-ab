import { db } from "../database.ts";
import { BadRequestError, NotFoundError } from "../errors/HttpError.ts";
import type { CreateEncounterInput } from "../validation/encounters.schemas.ts";

export interface EncounterRow {
  id: number;
  patient_id: number;
  started_at: string;
  chief_complaint: string;
  notes: string | null;
}

export interface EncounterJson {
  id: number;
  patientId: number;
  startedAt: string;
  chiefComplaint: string;
  notes: string | null;
}

function toEncounterJson(row: EncounterRow): EncounterJson {
  return {
    id: row.id,
    patientId: row.patient_id,
    startedAt: row.started_at,
    chiefComplaint: row.chief_complaint,
    notes: row.notes,
  };
}

function ensurePatientExists(rawId: string): number {
  if (!/^\d+$/.test(rawId)) {
    throw new BadRequestError("ID de paciente inválido.");
  }
  const id = Number(rawId);
  const exists = db.prepare("SELECT 1 FROM patients WHERE id = ?").get(id);
  if (!exists) {
    throw new NotFoundError("Paciente não encontrado.");
  }
  return id;
}

export function listEncountersByPatient(rawPatientId: string): EncounterJson[] {
  const patientId = ensurePatientExists(rawPatientId);
  const rows = db
    .prepare(
      `SELECT id, patient_id, started_at, chief_complaint, notes
         FROM encounters
        WHERE patient_id = ?
        ORDER BY started_at DESC, id DESC`
    )
    .all(patientId) as EncounterRow[];

  return rows.map(toEncounterJson);
}

export function createEncounter(
  rawPatientId: string,
  input: CreateEncounterInput
): EncounterJson {
  const patientId = ensurePatientExists(rawPatientId);

  const result = db
    .prepare(
      `INSERT INTO encounters (patient_id, started_at, chief_complaint, notes)
       VALUES (?, ?, ?, ?)`
    )
    .run(patientId, input.startedAt, input.chiefComplaint, input.notes);

  const created = db
    .prepare(
      `SELECT id, patient_id, started_at, chief_complaint, notes
         FROM encounters
        WHERE id = ?`
    )
    .get(Number(result.lastInsertRowid)) as EncounterRow;

  return toEncounterJson(created);
}
