"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_repository_1 = __importDefault(require("../../DB/Repository/user.repository"));
const google_auth_library_1 = require("google-auth-library");
const config_1 = require("../../config/config");
const user_enum_1 = require("../../common/enums/user.enum");
const cache_service_1 = __importDefault(require("../../common/services/cache.service"));
const email_service_1 = __importDefault(require("../../common/utils/email/email.service"));
const exceptions_1 = require("../../common/types/exceptions");
const hash_1 = require("../../common/security/hash");
const token_service_1 = __importDefault(require("../../common/services/token.service"));
const email_event_1 = __importDefault(require("../../common/utils/email/email.event"));
const email_enum_1 = require("../../common/enums/email.enum");
class AuthService {
    _userRepo;
    _tokenService;
    _cacheService;
    _mailService;
    _client;
    constructor() {
        this._userRepo = user_repository_1.default;
        this._tokenService = token_service_1.default;
        this._cacheService = cache_service_1.default;
        this._mailService = email_service_1.default;
        this._client = new google_auth_library_1.OAuth2Client();
    }
    signup = async (bodyData) => {
        const { email } = bodyData;
        const userEmail = await this._userRepo.findOne({ filter: { email } });
        if (userEmail) {
            throw new exceptions_1.ConflictException("Email Already Exists");
        }
        // password hashing + phone encryption happen in the user model pre("save") hook
        const newUser = await this._userRepo.createOne({
            doc: bodyData,
        });
        email_event_1.default.emit("send-otp", {
            email,
            subject: email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL,
        });
        // never send the password hash back to the client
        const { password, ...userData } = newUser.toJSON();
        return userData;
    };
    login = async (bodyData) => {
        const { email, password } = bodyData;
        const user = await this._userRepo.findOne({ filter: { email } });
        if (!user) {
            throw new exceptions_1.NotFoundException("Invalid Email or Password");
        }
        if (!user.confirmEmail) {
            throw new exceptions_1.BadRequestException("Confirm your email first");
        }
        // google accounts have no password => they must use /loginWithGmail
        if (user.provider === user_enum_1.ProviderEnum.GOOGLE) {
            throw new exceptions_1.BadRequestException("This account uses Google, please login with Gmail");
        }
        const isMatch = await (0, hash_1.compareHash)({
            value: password,
            hash: user.password,
        });
        if (!isMatch) {
            throw new exceptions_1.NotFoundException("Invalid Email or Password");
        }
        return this._tokenService.createLoginTokens({ user });
    };
    //--------------------------- OTP (email confirmation)
    async confirmEmail(bodyData) {
        const { email, otp } = bodyData;
        const user = await this._userRepo.findOne({
            filter: { email, confirmEmail: false },
        });
        if (!user) {
            throw new exceptions_1.NotFoundException("Invalid Account");
        }
        const hashedOTP = await this._cacheService.getValue(this._cacheService.getEmailKey(email, email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL));
        if (!hashedOTP) {
            throw new exceptions_1.BadRequestException("OTP Expired");
        }
        const isOTPValid = await (0, hash_1.compareHash)({ value: otp, hash: hashedOTP });
        if (!isOTPValid) {
            throw new exceptions_1.BadRequestException("Invalid OTP");
        }
        user.confirmEmail = true;
        await user.save();
        await this._cacheService.delKey(this._cacheService.getEmailKey(email, email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL));
    }
    async resendConfirmEmail(email) {
        const user = await this._userRepo.findOne({
            filter: { email, confirmEmail: false },
        });
        if (!user) {
            throw new exceptions_1.NotFoundException("Invalid Account");
        }
        await this._mailService.checkOTP(email, email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL);
        email_event_1.default.emit("send-otp", {
            email,
            subject: email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL,
        });
    }
    // How many seconds are left before the OTP expires (shows the Redis TTL).
    otpTimeLeft = async ({ email, }) => {
        const secondsLeft = await this._cacheService.ttlKey(this._cacheService.getEmailKey(email, email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL));
        return { email, secondsLeft: secondsLeft > 0 ? secondsLeft : 0 };
    };
    //--------------------------- Forget Password
    async sendOtpForgetPassword(email) {
        const user = await this._userRepo.findOne({
            filter: { email, confirmEmail: true },
        });
        // don't tell the client whether the email exists
        if (!user) {
            return;
        }
        await this._mailService.checkOTP(email, email_enum_1.EmailSubjectEnum.FORGET_PASSWORD);
        email_event_1.default.emit("send-otp", {
            email,
            subject: email_enum_1.EmailSubjectEnum.FORGET_PASSWORD,
        });
    }
    async verifyForgetPasswordOTP(bodyData) {
        const { email, otp } = bodyData;
        const user = await this._userRepo.findOne({
            filter: { email, confirmEmail: true },
        });
        if (!user) {
            throw new exceptions_1.NotFoundException("Invalid Account");
        }
        const hashedOTP = await this._cacheService.getValue(this._cacheService.getEmailKey(email, email_enum_1.EmailSubjectEnum.FORGET_PASSWORD));
        if (!hashedOTP) {
            throw new exceptions_1.BadRequestException("OTP Expired");
        }
        const isOTPValid = await (0, hash_1.compareHash)({ value: otp, hash: hashedOTP });
        if (!isOTPValid) {
            throw new exceptions_1.BadRequestException("Invalid OTP");
        }
        return user;
    }
    async resetPassword(bodyData) {
        const { email, otp, password } = bodyData;
        const user = await this.verifyForgetPasswordOTP({ email, otp });
        // plain password => the pre("save") hook hashes it (hashing here too = double hash)
        user.password = password;
        user.changeCredentialTime = new Date();
        await user.save();
        const result = await Promise.all([
            this._cacheService.getAllKeys(this._cacheService.getBaseUserRevokeTokenKey(user.id)),
            this._cacheService.getAllKeys(this._cacheService.getEmailKey(email, email_enum_1.EmailSubjectEnum.FORGET_PASSWORD)),
        ]);
        const keys = [...result[0], ...result[1]];
        // Redis DEL with an empty list fails, so only delete when there are keys
        if (keys.length) {
            await this._cacheService.delKey(keys);
        }
    }
    //--------------------------- Google
    async _verify(token) {
        let payload;
        try {
            const ticket = await this._client.verifyIdToken({
                idToken: token,
                audience: config_1.GOOGLE_CLIENT_IDS,
            });
            payload = ticket.getPayload();
        }
        catch (error) {
            // bad / expired / wrong-audience token => 401 instead of 500
            throw new exceptions_1.UnAuthorizedException("Invalid Google Token");
        }
        if (!payload) {
            throw new exceptions_1.UnAuthorizedException("Invalid Google Token");
        }
        return payload;
    }
    async signupOrLoginWithGoogle(idToken) {
        const result = await this._verify(idToken);
        if (!result.email_verified) {
            throw new exceptions_1.BadRequestException("Please verify your email first");
        }
        const userData = await this._userRepo.findOne({
            filter: { email: result.email },
        });
        if (userData) {
            if (userData.provider === user_enum_1.ProviderEnum.SYSTEM) {
                throw new exceptions_1.BadRequestException("You can't login with Google, you need to login with your password");
            }
            if (userData.provider === user_enum_1.ProviderEnum.GOOGLE) {
                return {
                    statusCode: 200,
                    tokens: this._tokenService.createLoginTokens({ user: userData }),
                };
            }
        }
        const newUser = await this._userRepo.createOne({
            doc: {
                username: `${result.given_name} ${result.family_name}`,
                email: result.email,
                provider: user_enum_1.ProviderEnum.GOOGLE,
                confirmEmail: true,
                profilePicPath: result.picture,
            },
        });
        return {
            statusCode: 201,
            tokens: this._tokenService.createLoginTokens({ user: newUser }),
        };
    }
}
exports.default = new AuthService();
