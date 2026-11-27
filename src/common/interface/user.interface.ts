import { GenderEnum, ProviderEnum, RoleEnum } from "../enums/user.enum";

export interface IUser {
  username: string; // virtual => firstName + lastName
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  phone?: string;
  gender: GenderEnum;
  role: RoleEnum;
  provider: ProviderEnum;
  DOB?: Date;
  confirmEmail: boolean;
  profilePicPath?: string;
  coverPicsPath?: string[];
  deletedAt?: Date;
  changeCredentialTime?: Date;
}
