import type { NextFunction, Request, Response } from "express";
import ApplicationException from "../common/types/error.type";
import { ConflictException } from "../common/types/exceptions";
import { NODE_ENV } from "../config/config";

function globalErrMiddleware(
  err: ApplicationException,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const isDev = NODE_ENV !== "PROD";

  // MongoDB duplicate key (e.g. email already used) => 409 Conflict
  const mongoErr = err as ApplicationException & {
    code?: number;
    keyPattern?: Record<string, unknown>;
  };
  if (mongoErr.code === 11000) {
    const field = Object.keys(mongoErr.keyPattern || {})[0] || "field";
    err = new ConflictException(`${field} already exists.`);
  }

  console.log({ err });

  res
    .status(err.status || 500)
    .json({
      errMsg: err.message,
      stack: isDev ? err.stack : undefined,
      err,
      extra: err.cause,
    });
}

export default globalErrMiddleware;
