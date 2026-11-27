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
exports.validationFields = void 0;
const z = __importStar(require("zod"));
const mongoose_1 = require("mongoose");
const system_enum_1 = require("./enums/system.enum");
const user_enum_1 = require("./enums/user.enum");
const validationFields = (lang) => {
    return {
        username: z.string().min(2).max(20), // First Last
        email: z.email({
            error: lang == system_enum_1.SystemLanguageEnum.EN
                ? "Email Must Follow This Pattern email@domain.com"
                : "يجب أن يتبع البريد الإلكتروني هذا النمط email@domain.com",
        }),
        password: z
            .string()
            .regex(/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&* ]).{8,16}$/g),
        phone: z.e164(),
        gender: z.literal((0, user_enum_1.enumValues)(user_enum_1.GenderEnum)),
        DOB: z.date(),
        otp: z.string().regex(/^\d{6}$/),
        id: z.string().refine((value) => {
            return mongoose_1.Types.ObjectId.isValid(value);
        }, { error: "Invalid ObjectId" }),
    };
};
exports.validationFields = validationFields;
