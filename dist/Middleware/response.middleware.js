"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const responseFormatter = (controllerFn) => {
    return async (req, res, next) => {
        const { status = 200, message = "done", data, } = (await controllerFn(req, res, next)) || {};
        if (res.headersSent)
            return;
        return res.status(status).json({ message, data });
    };
};
exports.default = responseFormatter;
