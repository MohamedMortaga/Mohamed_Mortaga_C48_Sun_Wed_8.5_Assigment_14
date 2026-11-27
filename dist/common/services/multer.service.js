"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MulterService = void 0;
const promises_1 = require("node:fs/promises");
const node_path_1 = require("node:path");
const file_type_1 = require("file-type");
const exceptions_1 = require("../types/exceptions");
class MulterService {
    async processFile({ file, acceptedFileTypes = [], folderName = "General", }) {
        let fileContent;
        if (file.path) {
            fileContent = await (0, promises_1.readFile)((0, node_path_1.resolve)(file.path));
        }
        else {
            fileContent = file.buffer;
        }
        // real type from the file bytes (the client can fake the mimetype)
        const actualFileType = await (0, file_type_1.fileTypeFromBuffer)(fileContent);
        if (!actualFileType ||
            (acceptedFileTypes.length &&
                !acceptedFileTypes.includes(actualFileType.mime))) {
            if (file.path) {
                await (0, promises_1.unlink)((0, node_path_1.resolve)(file.path));
            }
            throw new exceptions_1.BadRequestException("Invalid Actual File Format");
        }
        // files go to S3 now, so no local copy is kept
        if (file.path) {
            file.buffer = fileContent; // S3 uploads from the buffer
            await (0, promises_1.unlink)((0, node_path_1.resolve)(file.path));
        }
        return file;
    }
    async processFiles({ files, acceptedFileTypes, folderName, }) {
        for (const file of files) {
            await this.processFile({ file, acceptedFileTypes, folderName });
        }
    }
    async processFields({ fields, acceptedFileTypes, folderName, }) {
        for (const key of Object.keys(fields)) {
            await this.processFiles({
                files: fields[key],
                acceptedFileTypes,
                folderName,
            });
        }
    }
}
exports.MulterService = MulterService;
exports.default = new MulterService();
