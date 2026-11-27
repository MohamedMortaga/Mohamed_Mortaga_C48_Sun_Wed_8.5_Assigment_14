import * as z from "zod";
import { Types } from "mongoose";
import { SystemLanguageEnum } from "./enums/system.enum";
import { GenderEnum, enumValues } from "./enums/user.enum";

export const validationFields = (lang: SystemLanguageEnum) => {
  return {
    username: z.string().min(2).max(20), // First Last
    email: z.email({
      error:
        lang == SystemLanguageEnum.EN
          ? "Email Must Follow This Pattern email@domain.com"
          : "يجب أن يتبع البريد الإلكتروني هذا النمط email@domain.com",
    }),
    password: z
      .string()
      .regex(/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&* ]).{8,16}$/g),
    phone: z.e164(),
    gender: z.literal(enumValues(GenderEnum) as GenderEnum[]),
    DOB: z.date(),
    otp: z.string().regex(/^\d{6}$/),
    id: z.string().refine(
      (value) => {
        return Types.ObjectId.isValid(value);
      },
      { error: "Invalid ObjectId" },
    ),
  };
};
