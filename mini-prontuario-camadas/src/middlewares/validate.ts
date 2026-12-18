import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";
import { BadRequestError } from "../errors/HttpError.ts";

export function validate(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      throw new BadRequestError(
        "Dados de entrada inválidos.",
        result.error.flatten().fieldErrors
      );
    }

    req.body = result.data;
    next();
  };
}
