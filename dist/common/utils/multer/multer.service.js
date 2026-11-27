"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processFile = processFile;
exports.processFiles = processFiles;
exports.processFields = processFields;
const promises_1 = require("node:fs/promises");
const node_path_1 = require("node:path");
const node_crypto_1 = require("node:crypto");
const file_type_1 = require("file-type");
const exceptions_1 = require("../../types/exceptions");
async function processFile(file, acceptedFileTypes = [], folderName = "general") {
    if (!file)
        return;
    const fileContent = file.path
        ? await (0, promises_1.readFile)((0, node_path_1.resolve)(file.path))
        : file.buffer;
    // real type from the file bytes (the client can fake the mimetype)
    const actualFileType = await (0, file_type_1.fileTypeFromBuffer)(fileContent);
    // Files with no detectable signature (e.g. .txt) are allowed only when no types are restricted
    if (acceptedFileTypes.length &&
        (!actualFileType || !acceptedFileTypes.includes(actualFileType.mime))) {
        if (file.path) {
            await (0, promises_1.unlink)((0, node_path_1.resolve)(file.path));
        }
        throw new exceptions_1.BadRequestException("Invalid Actual File Format");
    }
    if (file.path) {
        file.finalPath = file.path;
    }
    else {
        const dirPath = `./assets/${folderName}`;
        const ext = actualFileType?.ext || (0, node_path_1.extname)(file.originalname).slice(1) || "bin";
        const finalPath = `${dirPath}/${(0, node_crypto_1.randomUUID)()}.${ext}`;
        await (0, promises_1.mkdir)(dirPath, { recursive: true });
        await (0, promises_1.writeFile)((0, node_path_1.resolve)(finalPath), fileContent);
        file.finalPath = finalPath;
    }
    return file;
}
async function processFiles(files, acceptedFileTypes = [], folderName) {
    for (const file of files) {
        await processFile(file, acceptedFileTypes, folderName);
    }
}
async function processFields(fields, acceptedFileTypes = [], folderName) {
    for (const key of Object.keys(fields)) {
        await processFiles(fields[key], acceptedFileTypes, folderName);
    }
}
