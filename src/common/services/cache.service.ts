import { Id } from "../types/system.type";
import type { SetOptions } from "redis";
import { client } from "../../DB/redis.connection";
import { EmailSubjectEnum } from "../enums/email.enum";

// redis SetOptions with an optional expiration type (defaults to "EX" in setValue)
type CacheSetOptions = Omit<SetOptions, "expiration"> & {
  expiration?: {
    type?: "EX" | "PX" | "EXAT" | "PXAT";
    value: number;
  };
};

export class CacheService {
  constructor() {}

  getEmailBaseKey(email: string): string {
    return `User::${email}`;
  }

  getEmailKey(email: string, subject: EmailSubjectEnum): string {
    return `${this.getEmailBaseKey(email)}::${subject}`;
  }

  getEmailTrialsKey(email: string, subject: EmailSubjectEnum): string {
    return `${this.getEmailBaseKey(email)}::${subject}::Trials`;
  }

  getEmailBannedKey(email: string, subject: EmailSubjectEnum): string {
    return `${this.getEmailBaseKey(email)}::${subject}::Banned`;
  }

  getBaseUserRevokeTokenKey(userId: Id): string {
    return `User::${userId}::RevokeToken`;
  }

  getUserRevokeTokenKey({ userId, jti }: { userId: Id; jti: string }): string {
    return `${this.getBaseUserRevokeTokenKey(userId)}::${jti}`;
  }

  async setValue({
    key,
    value,
    options = { expiration: { type: "EX", value: 100 } },
  }: {
    key: string;
    value: string | number | object;
    options?: CacheSetOptions;
  }) {
    if (typeof value === "object") {
      value = JSON.stringify(value);
    }

    const { expiration, ...restOptions } = options;
    const setOptions: SetOptions = { ...restOptions };

    if (expiration) {
      setOptions.expiration = {
        type: expiration.type ?? "EX",
        value: expiration.value,
      };
    }

    return await client.set(key, value, setOptions);
  }

  async getValue(key: string) {
    let result: string | null = "";
    try {
      result = await client.get(key);
      return JSON.parse(result as string);
    } catch (error) {
      return result;
    }
  }

  async ttlKey(key: string) {
    return await client.ttl(key);
  }

  async isExists(keys: string | string[]) {
    return await client.exists(keys);
  }

  async updateValue({
    key,
    value,
    options = { expiration: { type: "EX", value: 100 } },
  }: {
    key: string;
    value: string;
    options?: CacheSetOptions;
  }) {
    const isKeyExists = await this.isExists(key);

    if (!isKeyExists) {
      return 0;
    }

    return await this.setValue({ key, value, options });
  }

  async delKey(keys: string | string[]) {
    return await client.del(keys);
  }

  async getAllKeys(prefix: string) {
    return await client.keys(`${prefix}*`);
  }

  async incrKey({ key, value = 1 }: { key: string; value?: number }) {
    return await client.incrBy(key, value);
  }

  async decrKey({ key, value = 1 }: { key: string; value?: number }) {
    return await client.decrBy(key, value);
  }
}

export default new CacheService();
