"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkFileContent = checkFileContent;
exports.handleFileMiddleware = handleFileMiddleware;
const promises_1 = require("node:fs/promises");
const multer_1 = __importDefault(require("multer"));
const multer_service_1 = __importDefault(require("../common/services/multer.service"));
const exceptions_1 = require("../common/types/exceptions");
async function checkFileContent({ req, acceptedFileTypes = [], folderName, }) {
    if (req.file) {
        await multer_service_1.default.processFile({ file: req.file, acceptedFileTypes, folderName });
    }
    else if (Array.isArray(req.files)) {
        await multer_service_1.default.processFiles({ files: req.files, acceptedFileTypes, folderName });
    }
    else if (req.files && typeof req.files === "object") {
        await multer_service_1.default.processFields({ fields: req.files, acceptedFileTypes, folderName });
    }
}
// delete what was already saved if one of the files failed
async function deleteUploadedFiles(req) {
    const files = (req.file
        ? [req.file]
        : Array.isArray(req.files)
            ? req.files
            : Object.values(req.files || {}).flat());
    await Promise.allSettled(files
        .map((file) => file.finalPath || file.path)
        .filter(Boolean)
        .map((path) => (0, promises_1.unlink)(path)));
}
function handleFileMiddleware({ multerMiddleware, folderName = "User", acceptedFileTypes = [], }) {
    return (req, res, next) => {
        multerMiddleware(req, res, async (error) => {
            if (error) {
                // multer errors (file too large, unexpected field...) => 400 instead of 500
                if (error instanceof multer_1.default.MulterError) {
                    return next(new exceptions_1.BadRequestException(error.message));
                }
                return next(error);
            }
            try {
                await checkFileContent({ req, acceptedFileTypes, folderName });
                next();
            }
            catch (error) {
                await deleteUploadedFiles(req);
                next(error);
            }
        });
    };
}
