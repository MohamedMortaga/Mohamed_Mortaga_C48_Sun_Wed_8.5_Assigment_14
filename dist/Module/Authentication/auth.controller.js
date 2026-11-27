"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_service_1 = __importDefault(require("./auth.service"));
const response_middleware_1 = __importDefault(require("../../Middleware/response.middleware"));
const validation_middleware_1 = __importDefault(require("../../Middleware/validation.middleware"));
const auth_validation_1 = require("./auth.validation");
const authRouter = (0, express_1.Router)();
authRouter.post("/signup", (0, validation_middleware_1.default)(auth_validation_1.signupSchema), (0, response_middleware_1.default)(async (req, res, next) => {
    const result = await auth_service_1.default.signup(req.validateData.body);
    return { data: result, status: 201, message: "Created" };
}));
authRouter.post("/login", (0, validation_middleware_1.default)(auth_validation_1.loginSchema), (0, response_middleware_1.default)(async (req, res, next) => {
    const result = await auth_service_1.default.login(req.validateData.body);
    return { data: result, status: 200, message: "done" };
}));
authRouter.patch("/confirm-email", (0, validation_middleware_1.default)(auth_validation_1.confirmEmailSchema), (0, response_middleware_1.default)(async (req, res, next) => {
    await auth_service_1.default.confirmEmail(req.validateData.body);
}));
authRouter.post("/resend-otp", (0, validation_middleware_1.default)(auth_validation_1.resendOtpSchema), (0, response_middleware_1.default)(async (req, res, next) => {
    await auth_service_1.default.resendConfirmEmail(req.validateData.body.email);
}));
// POST /auth/otp-time-left  { email }  -> seconds left before the OTP expires (Redis TTL)
authRouter.post("/otp-time-left", (0, validation_middleware_1.default)(auth_validation_1.otpTimeLeftSchema), (0, response_middleware_1.default)(async (req, res, next) => {
    const result = await auth_service_1.default.otpTimeLeft(req.validateData.body);
    return { data: result, status: 200, message: "done" };
}));
authRouter.post("/loginWithGmail", (0, validation_middleware_1.default)(auth_validation_1.loginWithGmailSchema), (0, response_middleware_1.default)(async (req, res, next) => {
    const { tokens, statusCode } = await auth_service_1.default.signupOrLoginWithGoogle(req.validateData.body.idToken);
    return { data: tokens, status: statusCode, message: "done" };
}));
authRouter.post("/verify-forget-password-otp", (0, validation_middleware_1.default)(auth_validation_1.verifyForgetPasswordOTPSchema), (0, response_middleware_1.default)(async (req, res) => {
    await auth_service_1.default.verifyForgetPasswordOTP(req.validateData.body);
}));
authRouter.patch("/reset-password", (0, validation_middleware_1.default)(auth_validation_1.resetPasswordSchema), (0, response_middleware_1.default)(async (req, res) => {
    await auth_service_1.default.resetPassword(req.validateData.body);
}));
authRouter.post("/send-otp-forget-password", (0, validation_middleware_1.default)(auth_validation_1.sendForgetPasswordOtpSchema), (0, response_middleware_1.default)(async (req, res) => {
    const result = await auth_service_1.default.sendOtpForgetPassword(req.validateData.body.email);
    return { data: result };
}));
exports.default = authRouter;
