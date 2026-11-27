"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dbConnection = dbConnection;
const mongoose_1 = __importDefault(require("mongoose"));
const config_1 = require("../config/config");
const redis_connection_1 = require("./redis.connection");
async function dbConnection() {
    try {
        await mongoose_1.default.connect(config_1.DB_URI, { dbName: config_1.DB_NAME });
        await (0, redis_connection_1.connectRedis)();
        console.log("DB Connected");
    }
    catch (err) {
        console.log("DB Connection Failed");
        console.log(err);
    }
}
