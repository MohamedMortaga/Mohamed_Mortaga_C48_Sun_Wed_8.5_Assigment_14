import type { NextFunction, Request, Response } from "express";
import { NotFoundException } from "../common/types/exceptions";

function notFoundMiddleware(req: Request, res: Response, next: NextFunction) {
  throw new NotFoundException(`INVALID URL ${req.url} OR METHOD ${req.method}`);
}

export default notFoundMiddleware;
