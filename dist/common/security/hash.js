"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashValue = hashValue;
exports.compareHash = compareHash;
const bcrypt = __importStar(require("bcrypt"));
const argon = __importStar(require("argon2"));
const config_1 = require("../../config/config");
const hash_enum_1 = require("../enums/hash.enum");
async function hashValue({ value, saltRound = config_1.SALT_ROUND, tool = hash_enum_1.HashToolEnum.BCRYPT, }) {
    let hashedValue;
    if (typeof value !== "string") {
        value = String(value);
    }
    switch (tool) {
        case hash_enum_1.HashToolEnum.BCRYPT:
            hashedValue = await bcrypt.hash(value, saltRound);
            break;
        case hash_enum_1.HashToolEnum.ARGON:
            hashedValue = await argon.hash(value);
            break;
        default:
            throw new Error(`Unsupported hash tool "${tool}"`);
    }
    return hashedValue;
}
async function compareHash({ value, hash, tool = hash_enum_1.HashToolEnum.BCRYPT, }) {
    switch (tool) {
        case hash_enum_1.HashToolEnum.BCRYPT:
            return await bcrypt.compare(value, hash);
        case hash_enum_1.HashToolEnum.ARGON:
            return await argon.verify(hash, value);
        default:
            throw new Error(`Unsupported hash tool "${tool}"`);
    }
}
