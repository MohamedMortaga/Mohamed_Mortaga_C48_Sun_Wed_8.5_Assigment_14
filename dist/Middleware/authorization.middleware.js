"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const exceptions_1 = require("../common/types/exceptions");
// must run after the authentication middleware (needs req.user)
function authorization(roles = []) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            throw new exceptions_1.ForbiddenException("You don't have access");
        }
        next();
    };
}
exports.default = authorization;
