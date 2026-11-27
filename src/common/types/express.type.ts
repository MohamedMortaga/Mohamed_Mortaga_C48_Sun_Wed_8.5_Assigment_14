import { JwtPayload } from "jsonwebtoken";
import { HUser } from "../../DB/Model/user.model";

declare module "express-serve-static-core" {
  interface Request {
    validateData: any;
    user: HUser;
    payload: JwtPayload;
  }
}
