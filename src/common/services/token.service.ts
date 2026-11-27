import jwt, { JwtPayload, Secret, SignOptions } from "jsonwebtoken";
import { TokenTypeEnum } from "../enums/token.enum";
import {
  BadRequestException,
  UnAuthorizedException,
} from "../types/exceptions";
import userRepository, {
  UserRepository,
} from "../../DB/Repository/user.repository";
import cacheService, { CacheService } from "./cache.service";
import { randomUUID } from "node:crypto";
import {
  JWT_ACCESS_EXPIRES_IN,
  JWT_ADMIN_ACCESS_SIGNATURE,
  JWT_ADMIN_REFRESH_SIGNATURE,
  JWT_REFRESH_EXPIRES_IN,
  JWT_USER_ACCESS_SIGNATURE,
  JWT_USER_REFRESH_SIGNATURE,
} from "../../config/config";
import { RoleEnum } from "../enums/user.enum";
import { HUser } from "../../DB/Model/user.model";
import { GenerateTokenObject } from "../types/token.type";

export class TokenService {
  private _userRepo: UserRepository;
  private _cacheService: CacheService;

  constructor() {
    this._userRepo = userRepository;
    this._cacheService = cacheService;
  }

  signToken({
    payload = {},
    signature,
    options,
  }: {
    payload?: object;
    signature: Secret;
    options?: SignOptions;
  }): string {
    return jwt.sign(payload, signature, options);
  }

  verifyToken({
    token,
    signature,
  }: {
    token: string;
    signature: Secret;
  }): JwtPayload {
    return jwt.verify(token, signature) as JwtPayload;
  }

  decodeToken(token: string): JwtPayload | null {
    return jwt.decode(token, { json: true });
  }

  getSignature(userRole = RoleEnum.USER) {
    let signatures: GenerateTokenObject = {
      access_signature: "",
      refresh_signature: "",
    };

    switch (userRole) {
      case RoleEnum.USER:
        signatures.access_signature = JWT_USER_ACCESS_SIGNATURE;
        signatures.refresh_signature = JWT_USER_REFRESH_SIGNATURE;
        break;
      case RoleEnum.ADMIN:
        signatures.access_signature = JWT_ADMIN_ACCESS_SIGNATURE;
        signatures.refresh_signature = JWT_ADMIN_REFRESH_SIGNATURE;
        break;

      default:
        break;
    }

    return signatures;
  }

  createLoginTokens({
    user,
    options,
    refreshExpiresIn = JWT_REFRESH_EXPIRES_IN,
  }: {
    user: HUser;
    options?: SignOptions;
    refreshExpiresIn?: number;
  }): { access_token: string; refresh_token: string } {
    const { access_signature, refresh_signature } = this.getSignature(
      user.role,
    );

    const jwtid = randomUUID();

    const access_token = this.signToken({
      signature: access_signature,
      options: {
        ...options,
        expiresIn: JWT_ACCESS_EXPIRES_IN,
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

  async checkToken({
    token,
    tokenType,
  }: {
    token: string;
    tokenType: TokenTypeEnum;
  }): Promise<{ user: HUser; payload: JwtPayload }> {
    const decoded = this.decodeToken(token);

    if (!decoded?.aud?.length) {
      throw new BadRequestException("Old Token data, Login Again");
    }

    if (!decoded.sub) {
      throw new UnAuthorizedException("Id Not Found");
    }

    // audience holds the role as a string ("0" / "1") => back to RoleEnum
    const { access_signature, refresh_signature } = this.getSignature(
      Number(decoded.aud[0]) as RoleEnum,
    );

    let payload: JwtPayload;

    try {
      payload = this.verifyToken({
        token,
        signature:
          tokenType == TokenTypeEnum.ACCESS
            ? access_signature
            : refresh_signature,
      });
    } catch (error) {
      // expired / wrong signature / wrong token type => 401 instead of 500
      throw new UnAuthorizedException("Invalid or Expired Token");
    }

    const user = await this._userRepo.findById({ id: decoded.sub });

    if (!user) {
      throw new UnAuthorizedException("User Not Found");
    }

    return { user, payload };
  }

  async revokeToken(payload: JwtPayload): Promise<void> {
    const iat = payload.iat as number;
    const tokenExpiryDate = iat + JWT_REFRESH_EXPIRES_IN;

    const consumedTime = Date.now() / 1000 - iat;

    await this._cacheService.setValue({
      key: this._cacheService.getUserRevokeTokenKey({
        userId: payload.sub as string,
        jti: payload.jti as string,
      }),
      value: payload.jti as string,
      // seconds left in the refresh token's life (Redis needs a whole number)
      options: {
        expiration: {
          value: Math.ceil(tokenExpiryDate - iat - consumedTime),
        },
      },
    });
  }
}

export default new TokenService();
