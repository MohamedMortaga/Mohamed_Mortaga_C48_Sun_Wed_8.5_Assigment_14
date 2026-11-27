import type { NextFunction, Request, Response } from "express";
import { TokenTypeEnum } from "../common/enums/token.enum";
import { UnAuthorizedException } from "../common/types/exceptions";
import tokenService from "../common/services/token.service";
import cacheService from "../common/services/cache.service";

function auth(tokenType: TokenTypeEnum = TokenTypeEnum.ACCESS) {
  return async function (req: Request, res: Response, next: NextFunction) {
    const authorization = req.headers.authorization;

    if (!authorization) {
      throw new UnAuthorizedException("You need to login");
    }

    const [key, credential] = authorization.split(" ");

    switch (key) {
      case "Basic":
        // Basic login isn't implemented => reject instead of letting the request
        // through without a user (and never log the decoded email:password)
        throw new UnAuthorizedException("Basic authorization not supported");

      case "Bearer":
        const { user, payload } = await tokenService.checkToken({
          token: credential!,
          tokenType,
        });

        if (
          await cacheService.isExists(
            cacheService.getUserRevokeTokenKey({
              userId: payload.sub!,
              jti: payload.jti!,
            }),
          )
        ) {
          throw new UnAuthorizedException("logged-out, Please login again");
        }

        // password reset / logout from all devices => older tokens are invalid
        // (no changeCredentialTime => Number(undefined) = NaN => check is false)
        if (payload.iat! < Number(user.changeCredentialTime) / 1000) {
          throw new UnAuthorizedException("logged-out, Please login again");
        }

        req.user = user;
        req.payload = payload;
        break;

      default:
        throw new UnAuthorizedException("Invalid authorization type");
    }

    next();
  };
}

export default auth;
