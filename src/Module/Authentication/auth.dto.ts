import z from "zod";
import {
  confirmEmailSchema,
  loginSchema,
  loginWithGmailSchema,
  resendOtpSchema,
  resetPasswordSchema,
  signupSchema,
  verifyForgetPasswordOTPSchema,
} from "./auth.validation";

export type SignupDTO = z.infer<ReturnType<typeof signupSchema>>;
export type LoginDTO = z.infer<ReturnType<typeof loginSchema>>;
export type ConfirmEmailDTO = z.infer<ReturnType<typeof confirmEmailSchema>>;
export type VerifyForgetPasswordDTO = z.infer<
  ReturnType<typeof verifyForgetPasswordOTPSchema>
>;
export type ResetPasswordDTO = z.infer<ReturnType<typeof resetPasswordSchema>>;
export type ResendOtpDTO = z.infer<ReturnType<typeof resendOtpSchema>>;
export type LoginWithGmailDTO = z.infer<
  ReturnType<typeof loginWithGmailSchema>
>;
