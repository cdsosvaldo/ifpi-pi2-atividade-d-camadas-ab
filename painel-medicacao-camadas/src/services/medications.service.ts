import { db } from "../database.ts";
import { NotFoundError } from "../errors/HttpError.ts";
import type { CreateMedicationInput } from "../validation/medications.schemas.ts";

export interface MedicationRow {
  id: number;
  patient_name: string;
  medication_name: string;
  dosage: string;
  route: string;
  scheduled_at: string;
  notes: string | null;
}

export interface MedicationOrder {
  id: number;
  patientName: string;
  medicationName: string;
  dosage: string;
  route: string;
  scheduledAt: string;
  notes: string | null;
}

function toMedicationJson(row: MedicationRow): MedicationOrder {
  return {
    id: row.id,
    patientName: row.patient_name,
    medicationName: row.medication_name,
    dosage: row.dosage,
    route: row.route,
    scheduledAt: row.scheduled_at,
    notes: row.notes,
  };
}

export function listMedications(patientNameQuery = ""): MedicationOrder[] {
  const term = patientNameQuery.trim();
  const rows = term
    ? (db
        .prepare(
          `SELECT id, patient_name, medication_name, dosage,
                  route, scheduled_at, notes
             FROM medication_orders
            WHERE patient_name LIKE ?
            ORDER BY scheduled_at ASC, id ASC`
        )
        .all(`%${term}%`) as MedicationRow[])
    : (db
        .prepare(
          `SELECT id, patient_name, medication_name, dosage,
                  route, scheduled_at, notes
             FROM medication_orders
            ORDER BY scheduled_at ASC, id ASC`
        )
        .all() as MedicationRow[]);

  return rows.map(toMedicationJson);
}

export function getMedicationById(id: string): MedicationOrder {
  const row = db
    .prepare(
      `SELECT id, patient_name, medication_name, dosage,
              route, scheduled_at, notes
         FROM medication_orders
        WHERE id = ?`
    )
    .get(id) as MedicationRow | undefined;

  if (!row) {
    throw new NotFoundError("Prescrição não encontrada.");
  }

  return toMedicationJson(row);
}

export function createMedication(input: CreateMedicationInput): MedicationOrder {
  const result = db
    .prepare(
      `INSERT INTO medication_orders
         (patient_name, medication_name, dosage, route, scheduled_at, notes)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.patientName,
      input.medicationName,
      input.dosage,
      input.route,
      input.scheduledAt,
      input.notes
    );

  const created = db
    .prepare(
      `SELECT id, patient_name, medication_name, dosage,
              route, scheduled_at, notes
         FROM medication_orders
        WHERE id = ?`
    )
    .get(Number(result.lastInsertRowid)) as MedicationRow;

  return toMedicationJson(created);
}

export function removeMedication(id: string): void {
  const existing = db
    .prepare("SELECT id FROM medication_orders WHERE id = ?")
    .get(id);

  if (!existing) {
    throw new NotFoundError("Prescrição não encontrada.");
  }

  db.prepare("DELETE FROM medication_orders WHERE id = ?").run(id);
}
