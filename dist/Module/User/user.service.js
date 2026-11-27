"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const config_1 = require("../../config/config");
const exceptions_1 = require("../../common/types/exceptions");
const system_enum_1 = require("../../common/enums/system.enum");
const user_repository_1 = __importDefault(require("../../DB/Repository/user.repository"));
const token_service_1 = __importDefault(require("../../common/services/token.service"));
const cache_service_1 = __importDefault(require("../../common/services/cache.service"));
const s3_service_1 = __importDefault(require("../../common/services/s3.service"));
class UserService {
    _userRepo;
    _tokenService;
    _cacheService;
    _S3Service;
    constructor() {
        this._userRepo = user_repository_1.default;
        this._tokenService = token_service_1.default;
        this._cacheService = cache_service_1.default;
        this._S3Service = s3_service_1.default;
    }
    getProfile(user, payload) {
        // never send the password hash back to the client
        const { password, ...userData } = user.toJSON();
        return { user: userData, payload };
    }
    async rotateToken(payload, user) {
        const iat = payload.iat;
        const tokenExpiryDate = iat + config_1.JWT_ACCESS_EXPIRES_IN;
        const currentDate = Date.now() / 1000;
        if (tokenExpiryDate > currentDate) {
            throw new exceptions_1.BadRequestException("Old Token Still Valid");
        }
        const tokens = this._tokenService.createLoginTokens({
            user,
            // the new refresh token only lives for what was left of the old one
            refreshExpiresIn: config_1.JWT_REFRESH_EXPIRES_IN - (Math.ceil(Date.now() / 1000) - iat),
        });
        await this._tokenService.revokeToken(payload);
        return tokens;
    }
    async logout(payload, user, action = system_enum_1.LogoutActionEnum.ONE) {
        switch (action) {
            case system_enum_1.LogoutActionEnum.ONE:
                await this._tokenService.revokeToken(payload);
                break;
            case system_enum_1.LogoutActionEnum.ALL: {
                user.changeCredentialTime = new Date();
                await user.save();
                const userTokenKeys = await this._cacheService.getAllKeys(this._cacheService.getBaseUserRevokeTokenKey(payload.sub));
                // Redis DEL with an empty list fails, so only delete when there are keys
                if (userTokenKeys.length) {
                    await this._cacheService.delKey(userTokenKeys);
                }
                break;
            }
            default:
                break;
        }
    }
    async uploadProfile(file, user) {
        const path = await this._S3Service.uploadLargeAsset({
            path: `${user.id}/profilePic`,
            file,
        });
        // delete the old profile pic from S3 after the new one is uploaded
        if (user.profilePicPath?.length) {
            await this._S3Service.deleteAsset({ Key: user.profilePicPath });
        }
        user.profilePicPath = path;
        await user.save();
        return user.profilePicPath;
    }
    async uploadCover(files, user) {
        const paths = await this._S3Service.uploadAssets({
            path: `${user.id}/coverPic`,
            files,
        });
        user.coverPicsPath = paths;
        await user.save();
        return user.coverPicsPath;
    }
}
exports.UserService = UserService;
exports.default = new UserService();
