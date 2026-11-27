"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginWithGmailSchema = exports.otpTimeLeftSchema = exports.sendForgetPasswordOtpSchema = exports.resendOtpSchema = exports.resetPasswordSchema = exports.verifyForgetPasswordOTPSchema = exports.confirmEmailSchema = exports.signupSchema = exports.loginSchema = void 0;
const z = __importStar(require("zod"));
const validation_1 = require("../../common/validation");
const loginSchemaBody = (lang) => {
    return z.object({
        email: (0, validation_1.validationFields)(lang).email,
        password: (0, validation_1.validationFields)(lang).password,
    });
};
const loginSchema = (lang) => {
    return z.object({
        body: loginSchemaBody(lang),
    });
};
exports.loginSchema = loginSchema;
const signupSchema = (lang) => {
    return z.object({
        body: loginSchemaBody(lang)
            .extend({
            username: (0, validation_1.validationFields)(lang).username,
            phone: (0, validation_1.validationFields)(lang).phone,
            gender: (0, validation_1.validationFields)(lang).gender.optional(),
            DOB: (0, validation_1.validationFields)(lang).DOB.optional(),
            confirmPassword: (0, validation_1.validationFields)(lang).password,
        })
            .refine((value) => {
            return value.confirmPassword === value.password;
        }, { error: "Confirm Password Miss Match Password" }),
    });
};
exports.signupSchema = signupSchema;
const confirmEmailSchema = (lang) => {
    return z.object({
        body: z.object({
            email: (0, validation_1.validationFields)(lang).email,
            otp: (0, validation_1.validationFields)(lang).otp,
        }),
    });
};
exports.confirmEmailSchema = confirmEmailSchema;
exports.verifyForgetPasswordOTPSchema = exports.confirmEmailSchema;
const resetPasswordSchema = (lang) => {
    return z.object({
        body: z
            .object({
            email: (0, validation_1.validationFields)(lang).email,
            otp: (0, validation_1.validationFields)(lang).otp,
            password: (0, validation_1.validationFields)(lang).password,
            confirmPassword: (0, validation_1.validationFields)(lang).password,
        })
            .refine((value) => value.confirmPassword === value.password, {
            error: "Confirm Password Miss Match Password",
        }),
    });
};
exports.resetPasswordSchema = resetPasswordSchema;
const resendOtpSchema = (lang) => {
    return z.object({
        body: z.object({
            email: (0, validation_1.validationFields)(lang).email,
        }),
    });
};
exports.resendOtpSchema = resendOtpSchema;
exports.sendForgetPasswordOtpSchema = exports.resendOtpSchema;
exports.otpTimeLeftSchema = exports.resendOtpSchema;
const loginWithGmailSchema = (lang) => {
    return z.object({
        body: z.object({
            idToken: z.string().min(1),
        }),
    });
};
exports.loginWithGmailSchema = loginWithGmailSchema;
