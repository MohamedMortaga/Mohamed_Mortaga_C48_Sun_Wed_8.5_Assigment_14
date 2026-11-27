"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const exceptions_1 = require("../common/types/exceptions");
const config_1 = require("../config/config");
function globalErrMiddleware(err, req, res, next) {
    const isDev = config_1.NODE_ENV !== "PROD";
    // MongoDB duplicate key (e.g. email already used) => 409 Conflict
    const mongoErr = err;
    if (mongoErr.code === 11000) {
        const field = Object.keys(mongoErr.keyPattern || {})[0] || "field";
        err = new exceptions_1.ConflictException(`${field} already exists.`);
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
exports.default = globalErrMiddleware;
