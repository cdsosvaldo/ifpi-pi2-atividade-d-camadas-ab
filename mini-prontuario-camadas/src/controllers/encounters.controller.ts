import type { Request, Response } from "express";
import * as encountersService from "../services/encounters.service.ts";
import type { CreateEncounterInput } from "../validation/encounters.schemas.ts";

export const encountersController = {
  list(req: Request, res: Response): void {
    const encounters = encountersService.listEncountersByPatient(
      String(req.params.id ?? "")
    );
    res.status(200).json(encounters);
  },

  create(req: Request, res: Response): void {
    const created = encountersService.createEncounter(
      String(req.params.id ?? ""),
      req.body as CreateEncounterInput
    );
    res.status(201).json(created);
  },
};
