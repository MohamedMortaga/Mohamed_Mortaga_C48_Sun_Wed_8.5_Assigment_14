import * as z from "zod";
import {
  LogoutActionEnum,
  SystemLanguageEnum,
} from "../../common/enums/system.enum";

export const logoutSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      // 0 => this device only, 1 => all devices
      action: z.enum(LogoutActionEnum),
    }),
  });
};
