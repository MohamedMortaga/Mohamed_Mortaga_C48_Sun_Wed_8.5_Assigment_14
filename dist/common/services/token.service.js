"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const token_enum_1 = require("../enums/token.enum");
const exceptions_1 = require("../types/exceptions");
const user_repository_1 = __importDefault(require("../../DB/Repository/user.repository"));
const cache_service_1 = __importDefault(require("./cache.service"));
const node_crypto_1 = require("node:crypto");
const config_1 = require("../../config/config");
const user_enum_1 = require("../enums/user.enum");
class TokenService {
    _userRepo;
    _cacheService;
    constructor() {
        this._userRepo = user_repository_1.default;
        this._cacheService = cache_service_1.default;
    }
    signToken({ payload = {}, signature, options, }) {
        return jsonwebtoken_1.default.sign(payload, signature, options);
    }
    verifyToken({ token, signature, }) {
        return jsonwebtoken_1.default.verify(token, signature);
    }
    decodeToken(token) {
        return jsonwebtoken_1.default.decode(token, { json: true });
    }
    getSignature(userRole = user_enum_1.RoleEnum.USER) {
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
    createLoginTokens({ user, options, refreshExpiresIn = config_1.JWT_REFRESH_EXPIRES_IN, }) {
        const { access_signature, refresh_signature } = this.getSignature(user.role);
        const jwtid = (0, node_crypto_1.randomUUID)();
        const access_token = this.signToken({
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
        const refresh_token = this.signToken({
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
    async checkToken({ token, tokenType, }) {
        const decoded = this.decodeToken(token);
        if (!decoded?.aud?.length) {
            throw new exceptions_1.BadRequestException("Old Token data, Login Again");
        }
        if (!decoded.sub) {
            throw new exceptions_1.UnAuthorizedException("Id Not Found");
        }
        // audience holds the role as a string ("0" / "1") => back to RoleEnum
        const { access_signature, refresh_signature } = this.getSignature(Number(decoded.aud[0]));
        let payload;
        try {
            payload = this.verifyToken({
                token,
                signature: tokenType == token_enum_1.TokenTypeEnum.ACCESS
                    ? access_signature
                    : refresh_signature,
            });
        }
        catch (error) {
            // expired / wrong signature / wrong token type => 401 instead of 500
            throw new exceptions_1.UnAuthorizedException("Invalid or Expired Token");
        }
        const user = await this._userRepo.findById({ id: decoded.sub });
        if (!user) {
            throw new exceptions_1.UnAuthorizedException("User Not Found");
        }
        return { user, payload };
    }
    async revokeToken(payload) {
        const iat = payload.iat;
        const tokenExpiryDate = iat + config_1.JWT_REFRESH_EXPIRES_IN;
        const consumedTime = Date.now() / 1000 - iat;
        await this._cacheService.setValue({
            key: this._cacheService.getUserRevokeTokenKey({
                userId: payload.sub,
                jti: payload.jti,
            }),
            value: payload.jti,
            // seconds left in the refresh token's life (Redis needs a whole number)
            options: {
                expiration: {
                    value: Math.ceil(tokenExpiryDate - iat - consumedTime),
                },
            },
        });
    }
}
exports.TokenService = TokenService;
exports.default = new TokenService();
