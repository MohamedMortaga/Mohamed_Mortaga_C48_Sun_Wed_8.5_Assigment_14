import type { NextFunction, Request, Response } from "express";
import { SystemLanguageEnum } from "../common/enums/system.enum";
import { BadRequestException } from "../common/types/exceptions";
import { ZodType } from "zod";

function validation(schema: (lang: SystemLanguageEnum) => ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const language = (req.headers["accept-language"] ||
      SystemLanguageEnum.EN) as SystemLanguageEnum;

    const validateData = schema(language).safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!validateData.success) {
      throw new BadRequestException("Validation Failed", {
        issues: validateData.error.issues,
      });
    }

    req.validateData = validateData.data;
    next();
  };
}

export default validation;
