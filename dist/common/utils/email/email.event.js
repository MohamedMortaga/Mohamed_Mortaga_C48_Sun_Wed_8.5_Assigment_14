"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_events_1 = require("node:events");
const email_service_1 = __importDefault(require("./email.service"));
const emailEvents = new node_events_1.EventEmitter();
emailEvents.on("send-otp", async ({ email, subject }) => {
    try {
        await email_service_1.default.sendOTP({ email, subject });
    }
    catch (error) {
        console.log("Error While Sending Email");
        console.log(error);
    }
});
exports.default = emailEvents;
