"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const multer_1 = __importDefault(require("multer"));
const promises_1 = require("node:fs/promises");
const node_crypto_1 = require("node:crypto");
const node_path_1 = require("node:path");
const exceptions_1 = require("../../types/exceptions");
const localUpload = ({ acceptedFileTypes = [], fileSize = 100, // MB
folderName = "general", } = {}) => {
    const storage = multer_1.default.diskStorage({
        destination: async (req, file, cb) => {
            try {
                const dist = `./assets/${folderName}`;
                await (0, promises_1.mkdir)((0, node_path_1.resolve)(dist), { recursive: true });
                cb(null, dist);
            }
            catch (error) {
                cb(error, "");
            }
        },
        filename: (req, file, cb) => {
            cb(null, `${(0, node_crypto_1.randomUUID)()}-${file.originalname}`);
        },
    });
    // checks the mimetype the client sent (the real content is checked later in checkFileContent)
    const fileFilter = (req, file, cb) => {
        if (acceptedFileTypes.length === 0) {
            return cb(null, true);
        }
        if (!acceptedFileTypes.includes(file.mimetype)) {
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
