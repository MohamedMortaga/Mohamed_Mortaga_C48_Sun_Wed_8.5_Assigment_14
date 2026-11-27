import * as bcrypt from "bcrypt";
import * as argon from "argon2";
import { SALT_ROUND } from "../../config/config";
import { HashToolEnum } from "../enums/hash.enum";

export async function hashValue({
  value,
  saltRound = SALT_ROUND,
  tool = HashToolEnum.BCRYPT,
}: {
  value: string | number;
  saltRound?: number;
  tool?: HashToolEnum;
}): Promise<string> {
  let hashedValue: string;

  if (typeof value !== "string") {
    value = String(value);
  }

  switch (tool) {
    case HashToolEnum.BCRYPT:
      hashedValue = await bcrypt.hash(value, saltRound);
      break;

    case HashToolEnum.ARGON:
      hashedValue = await argon.hash(value);
      break;

    default:
      throw new Error(`Unsupported hash tool "${tool}"`);
  }

  return hashedValue;
}

export async function compareHash({
  value,
  hash,
  tool = HashToolEnum.BCRYPT,
}: {
  value: string;
  hash: string;
  tool?: HashToolEnum;
}): Promise<boolean> {
  switch (tool) {
    case HashToolEnum.BCRYPT:
      return await bcrypt.compare(value, hash);

    case HashToolEnum.ARGON:
      return await argon.verify(hash, value);

    default:
      throw new Error(`Unsupported hash tool "${tool}"`);
  }
}
