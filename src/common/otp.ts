import { randomInt } from "node:crypto";

function generateOTP(): number {
  return randomInt(100000, 999999);
}

export default generateOTP;
