import CryptoJS from "crypto-js";
import { ENCRYPT_KEY } from "../../config/config";

export function encryptValue({
  value,
  key = ENCRYPT_KEY,
}: {
  value: string;
  key?: string;
}): string {
  return CryptoJS.AES.encrypt(value, key).toString();
}

export function decryptValue({
  cipherValue,
  key = ENCRYPT_KEY,
}: {
  cipherValue: string;
  key?: string;
}): string {
  const bytes = CryptoJS.AES.decrypt(cipherValue, key);
  return bytes.toString(CryptoJS.enc.Utf8);
}
