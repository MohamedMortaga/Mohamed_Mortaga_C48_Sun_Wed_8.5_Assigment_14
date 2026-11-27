"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const exceptions_1 = require("../common/types/exceptions");
function notFoundMiddleware(req, res, next) {
    throw new exceptions_1.NotFoundException(`INVALID URL ${req.url} OR METHOD ${req.method}`);
}
exports.default = notFoundMiddleware;
