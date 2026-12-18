import { z } from "zod";

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function isRealIsoDateTime(value: string): boolean {
  if (!ISO_DATE_TIME.test(value)) return false;
  const [datePart, timePart] = value.split("T");
  if (!datePart || !timePart) return false;
  const [y, m, d] = datePart.split("-").map(Number);
  const [h, min] = timePart.split(":").map(Number);
  if (
    !y || !m || !d ||
    m < 1 || m > 12 || d < 1 || d > 31 ||
    h === undefined || min === undefined ||
    h < 0 || h > 23 || min < 0 || min > 59
  ) {
    return false;
  }
  const probe = new Date(Date.UTC(y, m - 1, d));
  return (
    probe.getUTCFullYear() === y &&
    probe.getUTCMonth() === m - 1 &&
    probe.getUTCDate() === d
  );
}

export const createEncounterSchema = z.object({
  startedAt: z
    .string({ required_error: "O campo 'startedAt' é obrigatório." })
    .trim()
    .regex(ISO_DATE_TIME, "O campo 'startedAt' deve estar no formato AAAA-MM-DDTHH:MM.")
    .refine(isRealIsoDateTime, "O campo 'startedAt' deve conter data e hora válidas."),
  chiefComplaint: z
    .string({ required_error: "A queixa principal (chiefComplaint) é obrigatória." })
    .trim()
    .min(1, "A queixa principal (chiefComplaint) não pode ser apenas espaços."),
  notes: z
    .string()
    .optional()
    .nullable()
    .transform((val) => {
      if (typeof val !== "string") return null;
      const trimmed = val.trim();
      return trimmed.length > 0 ? trimmed : null;
    }),
});

export type CreateEncounterInput = z.infer<typeof createEncounterSchema>;
