import * as z from "zod";
import { validationFields } from "../../common/validation";
import { SystemLanguageEnum } from "../../common/enums/system.enum";

const loginSchemaBody = (lang: SystemLanguageEnum) => {
  return z.object({
    email: validationFields(lang).email,
    password: validationFields(lang).password,
  });
};

export const loginSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: loginSchemaBody(lang),
  });
};

export const signupSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: loginSchemaBody(lang)
      .extend({
        username: validationFields(lang).username,
        phone: validationFields(lang).phone,
        gender: validationFields(lang).gender.optional(),
        DOB: validationFields(lang).DOB.optional(),
        confirmPassword: validationFields(lang).password,
      })
      .refine(
        (value) => {
          return value.confirmPassword === value.password;
        },
        { error: "Confirm Password Miss Match Password" },
      ),
  });
};

export const confirmEmailSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      email: validationFields(lang).email,
      otp: validationFields(lang).otp,
    }),
  });
};

export const verifyForgetPasswordOTPSchema = confirmEmailSchema;

export const resetPasswordSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z
      .object({
        email: validationFields(lang).email,
        otp: validationFields(lang).otp,
        password: validationFields(lang).password,
        confirmPassword: validationFields(lang).password,
      })
      .refine((value) => value.confirmPassword === value.password, {
        error: "Confirm Password Miss Match Password",
      }),
  });
};

export const resendOtpSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      email: validationFields(lang).email,
    }),
  });
};

export const sendForgetPasswordOtpSchema = resendOtpSchema;

export const otpTimeLeftSchema = resendOtpSchema;

export const loginWithGmailSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      idToken: z.string().min(1),
    }),
  });
};
