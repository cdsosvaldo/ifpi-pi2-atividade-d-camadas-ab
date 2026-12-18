import { Router } from "express";
import { medicationsController } from "../controllers/medications.controller.ts";
import { validate } from "../middlewares/validate.ts";
import { createMedicationSchema } from "../validation/medications.schemas.ts";

export const medicationsRouter = Router();

medicationsRouter.get("/", medicationsController.list);
medicationsRouter.get("/:id", medicationsController.getById);
medicationsRouter.post("/", validate(createMedicationSchema), medicationsController.create);
medicationsRouter.delete("/:id", medicationsController.remove);
