"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class ApplicationException extends Error {
    status;
    constructor(message, status, cause) {
        super(message, { cause });
        this.status = status;
        this.name = this.constructor.name;
    }
}
exports.default = ApplicationException;
