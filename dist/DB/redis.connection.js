"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.client = void 0;
exports.connectRedis = connectRedis;
const redis_1 = require("redis");
const config_1 = require("../config/config");
exports.client = (0, redis_1.createClient)({ url: config_1.REDIS_URI });
// Without an "error" listener, any Redis connection error crashes the whole server.
exports.client.on("error", (error) => {
    console.log("Redis Error:", error.message);
});
async function connectRedis() {
    try {
        await exports.client.connect();
        console.log("Redis Connected");
    }
    catch (error) {
        console.log("Redis Connection Failed");
        console.log(error);
    }
}
