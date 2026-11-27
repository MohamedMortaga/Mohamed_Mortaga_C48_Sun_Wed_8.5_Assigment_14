import { readFile, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { fileTypeFromBuffer } from "file-type";
import { BadRequestException } from "../types/exceptions";
import { MulterFileType } from "../types/multer.type";

export class MulterService {
  async processFile({
    file,
    acceptedFileTypes = [],
    folderName = "General",
  }: {
    file: MulterFileType;
    acceptedFileTypes?: string[];
    folderName?: string;
  }) {
    let fileContent: Buffer;

    if (file.path) {
      fileContent = await readFile(resolve(file.path));
    } else {
      fileContent = file.buffer;
    }

    // real type from the file bytes (the client can fake the mimetype)
    const actualFileType = await fileTypeFromBuffer(fileContent);

    if (
      !actualFileType ||
      (acceptedFileTypes.length &&
        !acceptedFileTypes.includes(actualFileType.mime))
    ) {
      if (file.path) {
        await unlink(resolve(file.path));
      }

      throw new BadRequestException("Invalid Actual File Format");
    }

    // files go to S3 now, so no local copy is kept
    if (file.path) {
      file.buffer = fileContent; // S3 uploads from the buffer
      await unlink(resolve(file.path));
    }

    return file;
  }

  async processFiles({
    files,
    acceptedFileTypes,
    folderName,
  }: {
    files: MulterFileType[];
    acceptedFileTypes?: string[];
    folderName?: string;
  }) {
    for (const file of files) {
      await this.processFile({ file, acceptedFileTypes, folderName });
    }
  }

  async processFields({
    fields,
    acceptedFileTypes,
    folderName,
  }: {
    fields: Record<string, MulterFileType[]>;
    acceptedFileTypes?: string[];
    folderName?: string;
  }) {
    for (const key of Object.keys(fields)) {
      await this.processFiles({
        files: fields[key]!,
        acceptedFileTypes,
        folderName,
      });
    }
  }
}

export default new MulterService();
