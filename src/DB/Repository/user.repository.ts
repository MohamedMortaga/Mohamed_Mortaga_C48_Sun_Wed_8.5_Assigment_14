import { IUser } from "../../common/interface/user.interface";
import userModel from "../Model/user.model";
import { DbRepository } from "./base.repository";

export class UserRepository extends DbRepository<IUser> {
  constructor() {
    super(userModel);
  }
}

export default new UserRepository();
