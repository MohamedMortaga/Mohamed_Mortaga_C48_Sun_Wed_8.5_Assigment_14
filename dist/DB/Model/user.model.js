"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const user_enum_1 = require("../../common/enums/user.enum");
const hash_1 = require("../../common/security/hash");
const encryption_1 = require("../../common/security/encryption");
const exceptions_1 = require("../../common/types/exceptions");
const userSchema = new mongoose_1.default.Schema({
    firstName: {
        type: String,
        minLength: 2,
        maxLength: 20,
        required: true,
    },
    lastName: {
        type: String,
        minLength: 2,
        maxLength: 20,
        required: true,
    },
    email: {
        type: String,
        lowercase: true,
        trim: true,
        unique: true,
        required: true,
    },
    password: {
        type: String,
        required: function () {
            return this.provider === user_enum_1.ProviderEnum.SYSTEM;
        },
    },
    phone: String,
    gender: {
        type: Number,
        enum: user_enum_1.GenderEnum,
        default: user_enum_1.GenderEnum.MALE,
    },
    role: {
        type: Number,
        enum: user_enum_1.RoleEnum,
        default: user_enum_1.RoleEnum.USER,
    },
    provider: {
        type: Number,
        enum: user_enum_1.ProviderEnum,
        default: user_enum_1.ProviderEnum.SYSTEM,
    },
    DOB: Date,
    confirmEmail: {
        type: Boolean,
        default: false,
    },
    profilePicPath: String,
    coverPicsPath: [String],
    deletedAt: Date,
    changeCredentialTime: Date,
}, {
    timestamps: true,
    optimisticConcurrency: true,
    toJSON: {
        virtuals: true,
    },
});
userSchema
    .virtual("username")
    .get(function () {
    return `${this.get("firstName")} ${this.get("lastName")}`;
})
    .set(function (value) {
    const [firstName, lastName] = value.split(" ") || [];
    this.set({ firstName, lastName });
});
// runs before save => google accounts must not have a password
userSchema.pre("validate", function () {
    if (this.provider === user_enum_1.ProviderEnum.GOOGLE && this.password) {
        throw new exceptions_1.BadRequestException("You can't enter password with google signup method");
    }
});
// hash / encrypt only when the value changed (no double hashing on later saves)
userSchema.pre("save", async function () {
    if (this.isModified("password"))
        this.password = await (0, hash_1.hashValue)({ value: this.password });
    if (this.isModified("phone"))
        this.phone = await (0, encryption_1.encryptValue)({ value: this.phone });
});
const userModel = mongoose_1.default.model("Users", userSchema);
exports.default = userModel;
