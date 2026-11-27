"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheService = void 0;
const redis_connection_1 = require("../../DB/redis.connection");
class CacheService {
    constructor() { }
    getEmailBaseKey(email) {
        return `User::${email}`;
    }
    getEmailKey(email, subject) {
        return `${this.getEmailBaseKey(email)}::${subject}`;
    }
    getEmailTrialsKey(email, subject) {
        return `${this.getEmailBaseKey(email)}::${subject}::Trials`;
    }
    getEmailBannedKey(email, subject) {
        return `${this.getEmailBaseKey(email)}::${subject}::Banned`;
    }
    getBaseUserRevokeTokenKey(userId) {
        return `User::${userId}::RevokeToken`;
    }
    getUserRevokeTokenKey({ userId, jti }) {
        return `${this.getBaseUserRevokeTokenKey(userId)}::${jti}`;
    }
    async setValue({ key, value, options = { expiration: { type: "EX", value: 100 } }, }) {
        if (typeof value === "object") {
            value = JSON.stringify(value);
        }
        const { expiration, ...restOptions } = options;
        const setOptions = { ...restOptions };
        if (expiration) {
            setOptions.expiration = {
                type: expiration.type ?? "EX",
                value: expiration.value,
            };
        }
        return await redis_connection_1.client.set(key, value, setOptions);
    }
    async getValue(key) {
        let result = "";
        try {
            result = await redis_connection_1.client.get(key);
            return JSON.parse(result);
        }
        catch (error) {
            return result;
        }
    }
    async ttlKey(key) {
        return await redis_connection_1.client.ttl(key);
    }
    async isExists(keys) {
        return await redis_connection_1.client.exists(keys);
    }
    async updateValue({ key, value, options = { expiration: { type: "EX", value: 100 } }, }) {
        const isKeyExists = await this.isExists(key);
        if (!isKeyExists) {
            return 0;
        }
        return await this.setValue({ key, value, options });
    }
    async delKey(keys) {
        return await redis_connection_1.client.del(keys);
    }
    async getAllKeys(prefix) {
        return await redis_connection_1.client.keys(`${prefix}*`);
    }
    async incrKey({ key, value = 1 }) {
        return await redis_connection_1.client.incrBy(key, value);
    }
    async decrKey({ key, value = 1 }) {
        return await redis_connection_1.client.decrBy(key, value);
    }
}
exports.CacheService = CacheService;
exports.default = new CacheService();
