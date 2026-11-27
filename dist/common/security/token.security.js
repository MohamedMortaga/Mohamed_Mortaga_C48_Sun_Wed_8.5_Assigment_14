"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signToken = signToken;
exports.getSignature = getSignature;
exports.createLoginTokens = createLoginTokens;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const node_crypto_1 = require("node:crypto");
const config_1 = require("../../config/config");
const user_enum_1 = require("../enums/user.enum");
function signToken({ payload = {}, signature, options, }) {
    return jsonwebtoken_1.default.sign(payload, signature, options);
}
function getSignature(userRole = user_enum_1.RoleEnum.USER) {
    let signatures = {
        access_signature: "",
        refresh_signature: "",
    };
    switch (userRole) {
        case user_enum_1.RoleEnum.USER:
            signatures.access_signature = config_1.JWT_USER_ACCESS_SIGNATURE;
            signatures.refresh_signature = config_1.JWT_USER_REFRESH_SIGNATURE;
            break;
        case user_enum_1.RoleEnum.ADMIN:
            signatures.access_signature = config_1.JWT_ADMIN_ACCESS_SIGNATURE;
            signatures.refresh_signature = config_1.JWT_ADMIN_REFRESH_SIGNATURE;
            break;
        default:
            break;
    }
    return signatures;
}
function createLoginTokens({ user, options, refreshExpiresIn = config_1.JWT_REFRESH_EXPIRES_IN, }) {
    const { access_signature, refresh_signature } = getSignature(user.role);
    const jwtid = (0, node_crypto_1.randomUUID)();
    const access_token = signToken({
        signature: access_signature,
        options: {
            ...options,
            expiresIn: config_1.JWT_ACCESS_EXPIRES_IN,
            subject: user.id,
            // jwt audience must be a string => role number as string
            audience: [String(user.role)],
            jwtid,
        },
    });
    const refresh_token = signToken({
        signature: refresh_signature,
        options: {
            ...options,
            expiresIn: refreshExpiresIn,
            subject: user.id,
            audience: [String(user.role)],
            jwtid,
        },
    });
    return { access_token, refresh_token };
}
