export enum GenderEnum {
  MALE,
  FEMALE,
}

export enum RoleEnum {
  USER,
  ADMIN,
}

export enum ProviderEnum {
  SYSTEM,
  GOOGLE,
}

// numeric TS enums also hold reverse keys ("MALE", "FEMALE"...) => keep numbers only
export const enumValues = (e: object): number[] =>
  Object.values(e).filter((v) => typeof v === "number");
