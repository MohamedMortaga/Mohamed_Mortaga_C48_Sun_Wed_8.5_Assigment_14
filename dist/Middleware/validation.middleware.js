"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const system_enum_1 = require("../common/enums/system.enum");
const exceptions_1 = require("../common/types/exceptions");
function validation(schema) {
    return (req, res, next) => {
        const language = (req.headers["accept-language"] ||
            system_enum_1.SystemLanguageEnum.EN);
        const validateData = schema(language).safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
        });
        if (!validateData.success) {
            throw new exceptions_1.BadRequestException("Validation Failed", {
                issues: validateData.error.issues,
            });
        }
        req.validateData = validateData.data;
        next();
    };
}
exports.default = validation;
