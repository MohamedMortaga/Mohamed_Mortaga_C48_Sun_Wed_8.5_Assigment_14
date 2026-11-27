import multer, { FileFilterCallback } from "multer";
import type { Request } from "express";
import { BadRequestException } from "../types/exceptions";

const localUpload = ({
  acceptedFileTypes = [],
  fileSize = 5, // MB
}: {
  acceptedFileTypes?: string[];
  fileSize?: number;
}) => {
  // file stays in memory, it's written to ./assets after its real content is checked (multer.service)
  const storage = multer.memoryStorage();

  // checks the mimetype the client sent (the real content is checked later in checkFileContent)
  const fileFilter = (
    req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback,
  ) => {
    if (acceptedFileTypes.length && !acceptedFileTypes.includes(file.mimetype)) {
      return cb(new BadRequestException("Invalid File Format"));
    }

    cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: fileSize * 1024 * 1024,
    },
  });
};

export default localUpload;
