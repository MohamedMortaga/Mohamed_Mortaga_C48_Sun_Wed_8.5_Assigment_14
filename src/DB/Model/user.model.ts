import mongoose, { HydratedDocument } from "mongoose";
import {
  GenderEnum,
  ProviderEnum,
  RoleEnum,
} from "../../common/enums/user.enum";
import { IUser } from "../../common/interface/user.interface";
import { hashValue } from "../../common/security/hash";
import { encryptValue } from "../../common/security/encryption";
import { BadRequestException } from "../../common/types/exceptions";

const userSchema = new mongoose.Schema<IUser>(
  {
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
      required: function (): boolean {
        return this.provider === ProviderEnum.SYSTEM;
      },
    },
    phone: String,
    gender: {
      type: Number,
      enum: GenderEnum,
      default: GenderEnum.MALE,
    },
    role: {
      type: Number,
      enum: RoleEnum,
      default: RoleEnum.USER,
    },
    provider: {
      type: Number,
      enum: ProviderEnum,
      default: ProviderEnum.SYSTEM,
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
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
    toJSON: {
      virtuals: true,
    },
  },
);

userSchema
  .virtual("username")
  .get(function () {
    return `${this.get("firstName")} ${this.get("lastName")}`;
  })
  .set(function (value: string) {
    const [firstName, lastName] = value.split(" ") || [];
    this.set({ firstName, lastName });
  });

// runs before save => google accounts must not have a password
userSchema.pre("validate", function () {
  if (this.provider === ProviderEnum.GOOGLE && this.password) {
    throw new BadRequestException(
      "You can't enter password with google signup method",
    );
  }
});

// hash / encrypt only when the value changed (no double hashing on later saves)
userSchema.pre("save", async function () {
  if (this.isModified("password"))
    this.password = await hashValue({ value: this.password! });

  if (this.isModified("phone"))
    this.phone = await encryptValue({ value: this.phone! });
});

const userModel = mongoose.model<IUser>("Users", userSchema);

export type HUser = HydratedDocument<IUser>;
export default userModel;
