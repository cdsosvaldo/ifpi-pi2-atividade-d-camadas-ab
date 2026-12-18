import type { Request, Response } from "express";
import * as patientsService from "../services/patients.service.ts";
import type { CreatePatientInput } from "../validation/patients.schemas.ts";

export const patientsController = {
  list(_req: Request, res: Response): void {
    res.status(200).json(patientsService.listPatients());
  },

  getById(req: Request, res: Response): void {
    res.status(200).json(patientsService.getPatientById(String(req.params.id ?? "")));
  },

  create(req: Request, res: Response): void {
    const created = patientsService.createPatient(req.body as CreatePatientInput);
    res.status(201).json(created);
  },

  uploadPhoto(req: Request, res: Response): void {
    const updated = patientsService.updatePatientPhoto(
      String(req.params.id ?? ""),
      req.file
    );
    res.status(200).json(updated);
  },
};
