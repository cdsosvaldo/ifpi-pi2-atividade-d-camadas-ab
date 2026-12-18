import { Router } from "express";
import { encountersController } from "../controllers/encounters.controller.ts";
import { validate } from "../middlewares/validate.ts";
import { createEncounterSchema } from "../validation/encounters.schemas.ts";

export const encountersRouter = Router({ mergeParams: true });

encountersRouter.get("/", encountersController.list);
encountersRouter.post("/", validate(createEncounterSchema), encountersController.create);
