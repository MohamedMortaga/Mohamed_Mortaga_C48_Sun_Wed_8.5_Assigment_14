import { MulterFileType } from "../../common/types/multer.type";
import type { JwtPayload } from "jsonwebtoken";
import {
  JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
} from "../../config/config";
import { BadRequestException } from "../../common/types/exceptions";
import { LogoutActionEnum } from "../../common/enums/system.enum";
import { HUser } from "../../DB/Model/user.model";
import userRepository, {
  UserRepository,
} from "../../DB/Repository/user.repository";
import tokenService, {
  TokenService,
} from "../../common/services/token.service";
import cacheService, {
  CacheService,
} from "../../common/services/cache.service";
import s3Service, { S3Service } from "../../common/services/s3.service";

export class UserService {
  private _userRepo: UserRepository;
  private _tokenService: TokenService;
  private _cacheService: CacheService;
  private _S3Service: S3Service;

  constructor() {
    this._userRepo = userRepository;
    this._tokenService = tokenService;
    this._cacheService = cacheService;
    this._S3Service = s3Service;
  }

  getProfile(user: HUser, payload: JwtPayload) {
    // never send the password hash back to the client
    const { password, ...userData } = user.toJSON();

    return { user: userData, payload };
  }

  async rotateToken(
    payload: JwtPayload,
    user: HUser,
  ): Promise<{ access_token: string; refresh_token: string }> {
    const iat = payload.iat as number;
    const tokenExpiryDate = iat + JWT_ACCESS_EXPIRES_IN;
    const currentDate = Date.now() / 1000;

    if (tokenExpiryDate > currentDate) {
      throw new BadRequestException("Old Token Still Valid");
    }

    const tokens = this._tokenService.createLoginTokens({
      user,
      // the new refresh token only lives for what was left of the old one
      refreshExpiresIn:
        JWT_REFRESH_EXPIRES_IN - (Math.ceil(Date.now() / 1000) - iat),
    });

    await this._tokenService.revokeToken(payload);

    return tokens;
  }

  async logout(
    payload: JwtPayload,
    user: HUser,
    action: LogoutActionEnum = LogoutActionEnum.ONE,
  ): Promise<void> {
    switch (action) {
      case LogoutActionEnum.ONE:
        await this._tokenService.revokeToken(payload);
        break;

      case LogoutActionEnum.ALL: {
        user.changeCredentialTime = new Date();
        await user.save();

        const userTokenKeys = await this._cacheService.getAllKeys(
          this._cacheService.getBaseUserRevokeTokenKey(payload.sub as string),
        );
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

  async uploadProfile(file: MulterFileType, user: HUser) {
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

  async uploadCover(files: MulterFileType[], user: HUser) {
    const paths = await this._S3Service.uploadAssets({
      path: `${user.id}/coverPic`,
      files,
    });

    user.coverPicsPath = paths;
    await user.save();

    return user.coverPicsPath;
  }
}

export default new UserService();
