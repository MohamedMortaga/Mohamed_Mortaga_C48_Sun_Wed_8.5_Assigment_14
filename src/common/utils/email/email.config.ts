import { createTransport } from "nodemailer";
import { EMAIL_PASSWORD, EMAIL_USER } from "../../../config/config";
const transporter = createTransport({
  service: "gmail",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASSWORD,
  },
});
export default transporter;
