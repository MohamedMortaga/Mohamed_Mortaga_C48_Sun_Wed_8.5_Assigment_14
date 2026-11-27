import type { NextFunction, Request, RequestHandler, Response } from "express";
import { unlink } from "node:fs/promises";
import multer from "multer";
import multerService from "../common/services/multer.service";
import { MulterFileType } from "../common/types/multer.type";
import { BadRequestException } from "../common/types/exceptions";

export async function checkFileContent({
  req,
  acceptedFileTypes = [],
  folderName,
}: {
  req: Request;
  acceptedFileTypes?: string[];
  folderName?: string;
}) {
  if (req.file) {
    await multerService.processFile({ file: req.file as MulterFileType, acceptedFileTypes, folderName });
  } else if (Array.isArray(req.files)) {
    await multerService.processFiles({ files: req.files as MulterFileType[], acceptedFileTypes, folderName });
  } else if (req.files && typeof req.files === "object") {
    await multerService.processFields({ fields: req.files as Record<string, MulterFileType[]>, acceptedFileTypes, folderName });
  }
}

// delete what was already saved if one of the files failed
async function deleteUploadedFiles(req: Request) {
  const files: MulterFileType[] = (req.file
    ? [req.file]
    : Array.isArray(req.files)
      ? req.files
      : Object.values(req.files || {}).flat()) as MulterFileType[];

  await Promise.allSettled(
    files
      .map((file) => file.finalPath || file.path)
      .filter(Boolean)
      .map((path) => unlink(path as string)),
  );
}

export function handleFileMiddleware({
  multerMiddleware,
  folderName = "User",
  acceptedFileTypes = [],
}: {
  multerMiddleware: RequestHandler;
  folderName?: string;
  acceptedFileTypes?: string[];
}) {
  return (req: Request, res: Response, next: NextFunction) => {
    multerMiddleware(req, res, async (error?: unknown) => {
      if (error) {
        // multer errors (file too large, unexpected field...) => 400 instead of 500
        if (error instanceof multer.MulterError) {
          return next(new BadRequestException(error.message));
        }
        return next(error);
      }

      try {
        await checkFileContent({ req, acceptedFileTypes, folderName });
        next();
      } catch (error) {
        await deleteUploadedFiles(req);
        next(error);
      }
    });
  };
}
