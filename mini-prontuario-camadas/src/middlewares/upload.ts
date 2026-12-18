import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import multer from "multer";
import { UnprocessableEntityError } from "../errors/HttpError.ts";

const UPLOADS_DIR = "uploads";
mkdirSync(UPLOADS_DIR, { recursive: true });

const MIME_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXTENSION[file.mimetype] ?? "";
    cb(null, `${randomUUID()}${ext}`);
  },
});

const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  if (file.mimetype in MIME_TO_EXTENSION) {
    cb(null, true);
    return;
  }

  cb(
    new UnprocessableEntityError(
      "Formato de arquivo não permitido. Envie uma imagem JPEG ou PNG."
    )
  );
};

export const uploadPhoto = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});
