import { NextFunction, Request, Response } from "express";
import { IResponse } from "../common/types/interface";

const responseFormatter = (controllerFn: Function) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const {
      status = 200,
      message = "done",
      data,
    }: IResponse<any> = (await controllerFn(req, res, next)) || {};

    if (res.headersSent) return;

    return res.status(status).json({ message, data });
  };
};

export default responseFormatter;
