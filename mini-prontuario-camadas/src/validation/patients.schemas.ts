import { z } from "zod";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isRealIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

export const createPatientSchema = z.object({
  name: z
    .string({ required_error: "O campo 'name' é obrigatório." })
    .trim()
    .min(1, "O campo 'name' é obrigatório e não pode ser vazio."),
  birthDate: z
    .string({ required_error: "O campo 'birthDate' é obrigatório." })
    .trim()
    .regex(ISO_DATE, "O campo 'birthDate' deve estar no formato AAAA-MM-DD.")
    .refine(isRealIsoDate, "O campo 'birthDate' deve ser uma data válida."),
  nationalId: z
    .string({ required_error: "O campo 'nationalId' é obrigatório." })
    .trim()
    .min(1, "O campo 'nationalId' é obrigatório."),
});

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
