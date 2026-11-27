"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailTemplate = void 0;
const email_enum_1 = require("../../enums/email.enum");
exports.EmailTemplate = {
    [email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL]: (code) => {
        return `
        <!DOCTYPE html>

        <html>
            <body>

                <h1>Confirm Your Email</h1>

                <p>
                    Your verification code is:
                </p>

                <h2>${code}</h2>

                <p>
                    This code expires in 5 minutes.
                </p>

            </body>
        </html>
    `;
    },
    [email_enum_1.EmailSubjectEnum.FORGET_PASSWORD]: (code) => {
        return `
        <!DOCTYPE html>

        <html>
            <body>

                <h1>Reset Your Password</h1>

                <p>
                    Your verification code is:
                </p>

                <h2>${code}</h2>

                <p>
                    This code expires in 5 minutes.
                </p>

            </body>
        </html>
    `;
    },
};
