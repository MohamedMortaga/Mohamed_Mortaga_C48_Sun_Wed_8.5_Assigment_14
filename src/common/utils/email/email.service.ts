import type { Attachment } from "nodemailer/lib/mailer";
import { EMAIL_USER } from "../../../config/config";
import cacheService, { CacheService } from "../../services/cache.service";
import { BadRequestException } from "../../types/exceptions";
import generateOTP from "../../otp";
import { hashValue } from "../../security/hash";
import transporter from "./email.config";
import { EmailTemplate } from "./email.template";
import { EmailSubjectEnum } from "../../enums/email.enum";

export class MailService {
  private _cacheService: CacheService;

  constructor() {
    this._cacheService = cacheService;
  }

  async sendMail({
    to,
    cc,
    bcc,
    subject,
    html,
    attachments,
  }: {
    to: string;
    cc?: string;
    bcc?: string;
    subject: EmailSubjectEnum;
    html: string;
    attachments?: Attachment[];
  }) {
    try {
      const info = await transporter.sendMail({
        from: `"Example Team" <${EMAIL_USER}>`,
        to,
        cc,
        bcc,
        subject,
        html,
        attachments,
      });

      console.log("Message sent: %s", info.messageId);
    } catch (err) {
      console.error("Error while sending mail:", err);
    }
  }

  async sendOTP({
    email,
    subject,
  }: {
    email: string;
    subject: EmailSubjectEnum;
  }) {
    const otp = generateOTP();

    await this.sendMail({
      to: email,
      subject,
      html: EmailTemplate[subject](otp),
    });

    await this._cacheService.setValue({
      key: this._cacheService.getEmailKey(email, subject),
      value: await hashValue({ value: otp }),
      options: { expiration: { type: "EX", value: 5 * 60 } },
    });

    if (await this._cacheService.getValue(this._cacheService.getEmailTrialsKey(email, subject))) {
      await this._cacheService.incrKey({ key: this._cacheService.getEmailTrialsKey(email, subject) });
    } else {
      await this._cacheService.setValue({
        key: this._cacheService.getEmailTrialsKey(email, subject),
        value: 1,
        options: { expiration: { type: "EX", value: 20 * 60 } },
      });
    }
  }

  async checkOTP(email: string, subject: EmailSubjectEnum) {
    const oldOTP_TTL = await this._cacheService.ttlKey(this._cacheService.getEmailKey(email, subject));

    if (oldOTP_TTL > 0) {
      throw new BadRequestException(
        `Invalid Request, There's already valid OTP, ${oldOTP_TTL}s `,
      );
    }

    const isBlocked = await this._cacheService.isExists(this._cacheService.getEmailBannedKey(email, subject));

    if (isBlocked) {
      throw new BadRequestException(`Please Try Again later`);
    }

    const userTrials = await this._cacheService.getValue(this._cacheService.getEmailTrialsKey(email, subject));

    if (userTrials == 2) {
      await this._cacheService.setValue({
        key: this._cacheService.getEmailBannedKey(email, subject),
        value: 0,
        options: { expiration: { type: "EX", value: 25 * 60 } },
      });
    }
  }
}

export default new MailService();
