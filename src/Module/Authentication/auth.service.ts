import { HUser } from "../../DB/Model/user.model";
import userRepository, {
  UserRepository,
} from "../../DB/Repository/user.repository";
import {
  ConfirmEmailDTO,
  LoginDTO,
  ResendOtpDTO,
  ResetPasswordDTO,
  SignupDTO,
  VerifyForgetPasswordDTO,
} from "./auth.dto";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { GOOGLE_CLIENT_IDS } from "../../config/config";
import { ProviderEnum } from "../../common/enums/user.enum";
import cacheService, {
  CacheService,
} from "../../common/services/cache.service";
import mailService, {
  MailService,
} from "../../common/utils/email/email.service";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnAuthorizedException,
} from "../../common/types/exceptions";
import { compareHash } from "../../common/security/hash";
import tokenService, {
  TokenService,
} from "../../common/services/token.service";
import emailEvents from "../../common/utils/email/email.event";
import { EmailSubjectEnum } from "../../common/enums/email.enum";

class AuthService {
  private _userRepo: UserRepository;
  private _tokenService: TokenService;
  private _cacheService: CacheService;
  private _mailService: MailService;
  private _client: OAuth2Client;

  constructor() {
    this._userRepo = userRepository;
    this._tokenService = tokenService;
    this._cacheService = cacheService;
    this._mailService = mailService;
    this._client = new OAuth2Client();
  }

  signup = async (bodyData: SignupDTO["body"]) => {
    const { email } = bodyData;

    const userEmail = await this._userRepo.findOne({ filter: { email } });

    if (userEmail) {
      throw new ConflictException("Email Already Exists");
    }

    // password hashing + phone encryption happen in the user model pre("save") hook
    const newUser: HUser = await this._userRepo.createOne({
      doc: bodyData,
    });

    emailEvents.emit("send-otp", {
      email,
      subject: EmailSubjectEnum.CONFIRM_EMAIL,
    });

    // never send the password hash back to the client
    const { password, ...userData } = newUser.toJSON();

    return userData;
  };
  login = async (
    bodyData: LoginDTO["body"],
  ): Promise<{ access_token: string; refresh_token: string }> => {
    const { email, password } = bodyData;

    const user = await this._userRepo.findOne({ filter: { email } });

    if (!user) {
      throw new NotFoundException("Invalid Email or Password");
    }

    if (!user.confirmEmail) {
      throw new BadRequestException("Confirm your email first");
    }

    // google accounts have no password => they must use /loginWithGmail
    if (user.provider === ProviderEnum.GOOGLE) {
      throw new BadRequestException(
        "This account uses Google, please login with Gmail",
      );
    }

    const isMatch = await compareHash({
      value: password,
      hash: user.password as string,
    });

    if (!isMatch) {
      throw new NotFoundException("Invalid Email or Password");
    }

    return this._tokenService.createLoginTokens({ user });
  };

  //--------------------------- OTP (email confirmation)

  async confirmEmail(bodyData: ConfirmEmailDTO["body"]): Promise<void> {
    const { email, otp } = bodyData;

    const user = await this._userRepo.findOne({
      filter: { email, confirmEmail: false },
    });

    if (!user) {
      throw new NotFoundException("Invalid Account");
    }

    const hashedOTP = await this._cacheService.getValue(
      this._cacheService.getEmailKey(email, EmailSubjectEnum.CONFIRM_EMAIL),
    );

    if (!hashedOTP) {
      throw new BadRequestException("OTP Expired");
    }

    const isOTPValid = await compareHash({ value: otp, hash: hashedOTP });

    if (!isOTPValid) {
      throw new BadRequestException("Invalid OTP");
    }

    user.confirmEmail = true;
    await user.save();
    await this._cacheService.delKey(
      this._cacheService.getEmailKey(email, EmailSubjectEnum.CONFIRM_EMAIL),
    );
  }

  async resendConfirmEmail(email: string): Promise<void> {
    const user = await this._userRepo.findOne({
      filter: { email, confirmEmail: false },
    });

    if (!user) {
      throw new NotFoundException("Invalid Account");
    }

    await this._mailService.checkOTP(email, EmailSubjectEnum.CONFIRM_EMAIL);

    emailEvents.emit("send-otp", {
      email,
      subject: EmailSubjectEnum.CONFIRM_EMAIL,
    });
  }

  // How many seconds are left before the OTP expires (shows the Redis TTL).
  otpTimeLeft = async ({
    email,
  }: ResendOtpDTO["body"]): Promise<{ email: string; secondsLeft: number }> => {
    const secondsLeft = await this._cacheService.ttlKey(
      this._cacheService.getEmailKey(email, EmailSubjectEnum.CONFIRM_EMAIL),
    );

    return { email, secondsLeft: secondsLeft > 0 ? secondsLeft : 0 };
  };

  //--------------------------- Forget Password

  async sendOtpForgetPassword(email: string): Promise<void> {
    const user = await this._userRepo.findOne({
      filter: { email, confirmEmail: true },
    });

    // don't tell the client whether the email exists
    if (!user) {
      return;
    }

    await this._mailService.checkOTP(email, EmailSubjectEnum.FORGET_PASSWORD);

    emailEvents.emit("send-otp", {
      email,
      subject: EmailSubjectEnum.FORGET_PASSWORD,
    });
  }

  async verifyForgetPasswordOTP(
    bodyData: VerifyForgetPasswordDTO["body"],
  ): Promise<HUser> {
    const { email, otp } = bodyData;

    const user = await this._userRepo.findOne({
      filter: { email, confirmEmail: true },
    });

    if (!user) {
      throw new NotFoundException("Invalid Account");
    }

    const hashedOTP = await this._cacheService.getValue(
      this._cacheService.getEmailKey(email, EmailSubjectEnum.FORGET_PASSWORD),
    );

    if (!hashedOTP) {
      throw new BadRequestException("OTP Expired");
    }

    const isOTPValid = await compareHash({ value: otp, hash: hashedOTP });

    if (!isOTPValid) {
      throw new BadRequestException("Invalid OTP");
    }

    return user;
  }

  async resetPassword(bodyData: ResetPasswordDTO["body"]): Promise<void> {
    const { email, otp, password } = bodyData;

    const user = await this.verifyForgetPasswordOTP({ email, otp });

    // plain password => the pre("save") hook hashes it (hashing here too = double hash)
    user.password = password;
    user.changeCredentialTime = new Date();
    await user.save();

    const result = await Promise.all([
      this._cacheService.getAllKeys(
        this._cacheService.getBaseUserRevokeTokenKey(user.id),
      ),
      this._cacheService.getAllKeys(
        this._cacheService.getEmailKey(email, EmailSubjectEnum.FORGET_PASSWORD),
      ),
    ]);

    const keys = [...result[0], ...result[1]];
    // Redis DEL with an empty list fails, so only delete when there are keys
    if (keys.length) {
      await this._cacheService.delKey(keys);
    }
  }

  //--------------------------- Google

  private async _verify(token: string): Promise<TokenPayload> {
    let payload: TokenPayload | undefined;

    try {
      const ticket = await this._client.verifyIdToken({
        idToken: token,
        audience: GOOGLE_CLIENT_IDS,
      });

      payload = ticket.getPayload();
    } catch (error) {
      // bad / expired / wrong-audience token => 401 instead of 500
      throw new UnAuthorizedException("Invalid Google Token");
    }

    if (!payload) {
      throw new UnAuthorizedException("Invalid Google Token");
    }

    return payload;
  }

  async signupOrLoginWithGoogle(idToken: string): Promise<{
    statusCode: number;
    tokens: { access_token: string; refresh_token: string };
  }> {
    const result = await this._verify(idToken);

    if (!result.email_verified) {
      throw new BadRequestException("Please verify your email first");
    }

    const userData = await this._userRepo.findOne({
      filter: { email: result.email },
    });

    if (userData) {
      if (userData.provider === ProviderEnum.SYSTEM) {
        throw new BadRequestException(
          "You can't login with Google, you need to login with your password",
        );
      }

      if (userData.provider === ProviderEnum.GOOGLE) {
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
        provider: ProviderEnum.GOOGLE,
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

export default new AuthService();
