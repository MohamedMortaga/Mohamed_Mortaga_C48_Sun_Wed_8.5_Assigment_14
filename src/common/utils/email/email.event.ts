import { EventEmitter } from "node:events";
import emailService from "./email.service";
import { EmailSubjectEnum } from "../../enums/email.enum";

const emailEvents = new EventEmitter();

emailEvents.on(
  "send-otp",
  async ({ email, subject }: { email: string; subject: EmailSubjectEnum }) => {
    try {
      await emailService.sendOTP({ email, subject });
    } catch (error) {
      console.log("Error While Sending Email");
      console.log(error);
    }
  },
);

export default emailEvents;
