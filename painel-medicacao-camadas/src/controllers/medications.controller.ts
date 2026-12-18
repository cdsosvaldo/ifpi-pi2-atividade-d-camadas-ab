import type { Request, Response } from "express";
import * as medicationsService from "../services/medications.service.ts";
import type { CreateMedicationInput } from "../validation/medications.schemas.ts";

export const medicationsController = {
  list(req: Request, res: Response): void {
    const patientName =
      typeof req.query.patientName === "string" ? req.query.patientName : "";
    res.status(200).json(medicationsService.listMedications(patientName));
  },

  getById(req: Request, res: Response): void {
    res.status(200).json(medicationsService.getMedicationById(String(req.params.id ?? "")));
  },

  create(req: Request, res: Response): void {
    const created = medicationsService.createMedication(req.body as CreateMedicationInput);
    res.status(201).json(created);
  },

  remove(req: Request, res: Response): void {
    medicationsService.removeMedication(String(req.params.id ?? ""));
    res.status(204).send();
  },
};
