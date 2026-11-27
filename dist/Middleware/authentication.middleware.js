"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const token_enum_1 = require("../common/enums/token.enum");
const exceptions_1 = require("../common/types/exceptions");
const token_service_1 = __importDefault(require("../common/services/token.service"));
const cache_service_1 = __importDefault(require("../common/services/cache.service"));
function auth(tokenType = token_enum_1.TokenTypeEnum.ACCESS) {
    return async function (req, res, next) {
        const authorization = req.headers.authorization;
        if (!authorization) {
            throw new exceptions_1.UnAuthorizedException("You need to login");
        }
        const [key, credential] = authorization.split(" ");
        switch (key) {
            case "Basic":
                // Basic login isn't implemented => reject instead of letting the request
                // through without a user (and never log the decoded email:password)
                throw new exceptions_1.UnAuthorizedException("Basic authorization not supported");
            case "Bearer":
                const { user, payload } = await token_service_1.default.checkToken({
                    token: credential,
                    tokenType,
                });
                if (await cache_service_1.default.isExists(cache_service_1.default.getUserRevokeTokenKey({
                    userId: payload.sub,
                    jti: payload.jti,
                }))) {
                    throw new exceptions_1.UnAuthorizedException("logged-out, Please login again");
                }
                // password reset / logout from all devices => older tokens are invalid
                // (no changeCredentialTime => Number(undefined) = NaN => check is false)
                if (payload.iat < Number(user.changeCredentialTime) / 1000) {
                    throw new exceptions_1.UnAuthorizedException("logged-out, Please login again");
                }
                req.user = user;
                req.payload = payload;
                break;
            default:
                throw new exceptions_1.UnAuthorizedException("Invalid authorization type");
        }
        next();
    };
}
exports.default = auth;
