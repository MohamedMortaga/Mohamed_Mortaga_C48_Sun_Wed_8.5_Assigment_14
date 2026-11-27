"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const config_1 = require("../../../config/config");
const cache_service_1 = __importDefault(require("../../services/cache.service"));
const exceptions_1 = require("../../types/exceptions");
const otp_1 = __importDefault(require("../../otp"));
const hash_1 = require("../../security/hash");
const email_config_1 = __importDefault(require("./email.config"));
const email_template_1 = require("./email.template");
class MailService {
    _cacheService;
    constructor() {
        this._cacheService = cache_service_1.default;
    }
    async sendMail({ to, cc, bcc, subject, html, attachments, }) {
        try {
            const info = await email_config_1.default.sendMail({
                from: `"Example Team" <${config_1.EMAIL_USER}>`,
                to,
                cc,
                bcc,
                subject,
                html,
                attachments,
            });
            console.log("Message sent: %s", info.messageId);
        }
        catch (err) {
            console.error("Error while sending mail:", err);
        }
    }
    async sendOTP({ email, subject, }) {
        const otp = (0, otp_1.default)();
        await this.sendMail({
            to: email,
            subject,
            html: email_template_1.EmailTemplate[subject](otp),
        });
        await this._cacheService.setValue({
            key: this._cacheService.getEmailKey(email, subject),
            value: await (0, hash_1.hashValue)({ value: otp }),
            options: { expiration: { type: "EX", value: 5 * 60 } },
        });
        if (await this._cacheService.getValue(this._cacheService.getEmailTrialsKey(email, subject))) {
            await this._cacheService.incrKey({ key: this._cacheService.getEmailTrialsKey(email, subject) });
        }
        else {
            await this._cacheService.setValue({
                key: this._cacheService.getEmailTrialsKey(email, subject),
                value: 1,
                options: { expiration: { type: "EX", value: 20 * 60 } },
            });
        }
    }
    async checkOTP(email, subject) {
        const oldOTP_TTL = await this._cacheService.ttlKey(this._cacheService.getEmailKey(email, subject));
        if (oldOTP_TTL > 0) {
            throw new exceptions_1.BadRequestException(`Invalid Request, There's already valid OTP, ${oldOTP_TTL}s `);
        }
        const isBlocked = await this._cacheService.isExists(this._cacheService.getEmailBannedKey(email, subject));
        if (isBlocked) {
            throw new exceptions_1.BadRequestException(`Please Try Again later`);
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
exports.MailService = MailService;
exports.default = new MailService();
