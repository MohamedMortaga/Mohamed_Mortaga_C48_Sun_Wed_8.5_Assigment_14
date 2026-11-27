import type { NextFunction, Request, Response } from "express";
import { RoleEnum } from "../common/enums/user.enum";
import { ForbiddenException } from "../common/types/exceptions";

// must run after the authentication middleware (needs req.user)
function authorization(roles: RoleEnum[] = []) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ForbiddenException("You don't have access");
    }

    next();
  };
}

export default authorization;
