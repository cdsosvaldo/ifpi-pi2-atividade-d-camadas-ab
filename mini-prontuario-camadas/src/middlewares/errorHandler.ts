import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { HttpError } from "../errors/HttpError.ts";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        statusCode: err.statusCode,
        details: err.details ?? null,
      },
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      res.status(413).json({
        error: {
          message: "O arquivo excede o limite máximo de 2MB.",
          statusCode: 413,
          details: null,
        },
      });
      return;
    }

    res.status(400).json({
      error: {
        message: `Erro no upload do arquivo: ${err.message}`,
        statusCode: 400,
        details: null,
      },
    });
    return;
  }

  if (err instanceof SyntaxError && "status" in err && (err as { status?: number }).status === 400) {
    res.status(400).json({
      error: {
        message: "JSON malformado no corpo da requisição.",
        statusCode: 400,
        details: null,
      },
    });
    return;
  }

  console.error("[errorHandler] Erro inesperado:", err);
  res.status(500).json({
    error: {
      message: "Erro interno do servidor.",
      statusCode: 500,
      details: null,
    },
  });
}
