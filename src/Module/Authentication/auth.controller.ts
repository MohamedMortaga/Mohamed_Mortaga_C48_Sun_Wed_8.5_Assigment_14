import { NextFunction, Request, Response, Router } from "express";
import authService from "./auth.service";
import responseFormatter from "../../Middleware/response.middleware";
import { IResponse } from "../../common/types/interface";
import validation from "../../Middleware/validation.middleware";
import {
  confirmEmailSchema,
  loginSchema,
  loginWithGmailSchema,
  otpTimeLeftSchema,
  resendOtpSchema,
  resetPasswordSchema,
  sendForgetPasswordOtpSchema,
  signupSchema,
  verifyForgetPasswordOTPSchema,
} from "./auth.validation";

const authRouter = Router();

authRouter.post(
  "/signup",

  validation(signupSchema),

  responseFormatter(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
      const result = await authService.signup(req.validateData.body);

      return { data: result, status: 201, message: "Created" };
    },
  ),
);

authRouter.post(
  "/login",
  validation(loginSchema),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<
      IResponse<{ access_token: string; refresh_token: string }>
    > => {
      const result = await authService.login(req.validateData.body);

      return { data: result, status: 200, message: "done" };
    },
  ),
);

authRouter.patch(
  "/confirm-email",
  validation(confirmEmailSchema),
  responseFormatter(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      await authService.confirmEmail(req.validateData.body);
    },
  ),
);

authRouter.post(
  "/resend-otp",
  validation(resendOtpSchema),
  responseFormatter(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      await authService.resendConfirmEmail(req.validateData.body.email);
    },
  ),
);

// POST /auth/otp-time-left  { email }  -> seconds left before the OTP expires (Redis TTL)
authRouter.post(
  "/otp-time-left",
  validation(otpTimeLeftSchema),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<{ email: string; secondsLeft: number }>> => {
      const result = await authService.otpTimeLeft(req.validateData.body);

      return { data: result, status: 200, message: "done" };
    },
  ),
);

authRouter.post(
  "/loginWithGmail",
  validation(loginWithGmailSchema),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<{ access_token: string; refresh_token: string }>> => {
      const { tokens, statusCode } = await authService.signupOrLoginWithGoogle(
        req.validateData.body.idToken,
      );

      return { data: tokens, status: statusCode, message: "done" };
    },
  ),
);

authRouter.post(
  "/verify-forget-password-otp",
  validation(verifyForgetPasswordOTPSchema),
  responseFormatter(async (req: Request, res: Response) => {
    await authService.verifyForgetPasswordOTP(req.validateData.body);
  }),
);

authRouter.patch(
  "/reset-password",
  validation(resetPasswordSchema),
  responseFormatter(async (req: Request, res: Response) => {
    await authService.resetPassword(req.validateData.body);
  }),
);

authRouter.post(
  "/send-otp-forget-password",

  validation(sendForgetPasswordOtpSchema),
  responseFormatter(async (req: Request, res: Response) => {
    const result = await authService.sendOtpForgetPassword(
      req.validateData.body.email,
    );

    return { data: result };
  }),
);

export default authRouter;
