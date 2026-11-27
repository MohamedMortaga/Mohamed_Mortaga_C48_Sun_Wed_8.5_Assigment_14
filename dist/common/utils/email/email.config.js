"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer_1 = require("nodemailer");
const config_1 = require("../../../config/config");
const transporter = (0, nodemailer_1.createTransport)({
    service: "gmail",
    auth: {
        user: config_1.EMAIL_USER,
        pass: config_1.EMAIL_PASSWORD,
    },
});
exports.default = transporter;
