"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const multer_1 = __importDefault(require("multer"));
const exceptions_1 = require("../types/exceptions");
const localUpload = ({ acceptedFileTypes = [], fileSize = 5, // MB
 }) => {
    // file stays in memory, it's written to ./assets after its real content is checked (multer.service)
    const storage = multer_1.default.memoryStorage();
    // checks the mimetype the client sent (the real content is checked later in checkFileContent)
    const fileFilter = (req, file, cb) => {
        if (acceptedFileTypes.length && !acceptedFileTypes.includes(file.mimetype)) {
            return cb(new exceptions_1.BadRequestException("Invalid File Format"));
        }
        cb(null, true);
    };
    return (0, multer_1.default)({
        storage,
        fileFilter,
        limits: {
            fileSize: fileSize * 1024 * 1024,
        },
    });
};
exports.default = localUpload;
