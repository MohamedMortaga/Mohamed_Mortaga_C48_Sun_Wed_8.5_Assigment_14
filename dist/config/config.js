"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3_BUCKET_NAME = exports.S3_SECRET_ACCESS_KEY = exports.S3_ACCESS_KEY = exports.AWS_REGION = exports.APP_NAME = exports.EMAIL_PASSWORD = exports.EMAIL_USER = exports.REDIS_URI = exports.GOOGLE_CLIENT_IDS = exports.JWT_ADMIN_REFRESH_SIGNATURE = exports.JWT_USER_REFRESH_SIGNATURE = exports.JWT_REFRESH_EXPIRES_IN = exports.JWT_ADMIN_ACCESS_SIGNATURE = exports.JWT_USER_ACCESS_SIGNATURE = exports.JWT_ACCESS_EXPIRES_IN = exports.ENCRYPT_KEY = exports.SALT_ROUND = exports.DB_NAME = exports.DB_URI = exports.PORT = exports.NODE_ENV = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const node_path_1 = __importDefault(require("node:path"));
// NODE_ENV => DEV / PROD
dotenv_1.default.config({
    path: process.env.NODE_ENV == "PROD"
        ? node_path_1.default.resolve("./.env.prod")
        : node_path_1.default.resolve("./.env.dev"),
});
exports.NODE_ENV = process.env.NODE_ENV || "DEV";
exports.PORT = Number(process.env.PORT) || 3000;
exports.DB_URI = process.env.DB_ATLAS || "";
exports.DB_NAME = process.env.DB_NAME || "social_media_dev";
exports.SALT_ROUND = Number(process.env.SALT_ROUND) || 12;
exports.ENCRYPT_KEY = process.env.ENCRYPT_KEY || "";
exports.JWT_ACCESS_EXPIRES_IN = Number(process.env.JWT_ACCESS_EXPIRES_IN);
exports.JWT_USER_ACCESS_SIGNATURE = process.env.JWT_USER_ACCESS_SIGNATURE;
exports.JWT_ADMIN_ACCESS_SIGNATURE = process.env
    .JWT_ADMIN_ACCESS_SIGNATURE;
exports.JWT_REFRESH_EXPIRES_IN = Number(process.env.JWT_REFRESH_EXPIRES_IN);
exports.JWT_USER_REFRESH_SIGNATURE = process.env.JWT_USER_REFRESH_SIGNATURE;
exports.JWT_ADMIN_REFRESH_SIGNATURE = process.env.JWT_ADMIN_REFRESH_SIGNATURE;
exports.GOOGLE_CLIENT_IDS = process.env.GOOGLE_CLIENT_IDS.split(",");
exports.REDIS_URI = process.env.REDIS_URI;
exports.EMAIL_USER = process.env.EMAIL_USER;
exports.EMAIL_PASSWORD = process.env.EMAIL_PASSWORD;
exports.APP_NAME = process.env.APP_NAME;
exports.AWS_REGION = process.env.AWS_REGION;
exports.S3_ACCESS_KEY = process.env.S3_ACCESS_KEY;
exports.S3_SECRET_ACCESS_KEY = process.env.S3_SECRET_ACCESS_KEY;
exports.S3_BUCKET_NAME = process.env.S3_BUCKET_NAME;
