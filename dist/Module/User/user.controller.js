"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_service_1 = __importDefault(require("./user.service"));
const response_middleware_1 = __importDefault(require("../../Middleware/response.middleware"));
const authentication_middleware_1 = __importDefault(require("../../Middleware/authentication.middleware"));
const validation_middleware_1 = __importDefault(require("../../Middleware/validation.middleware"));
const token_enum_1 = require("../../common/enums/token.enum");
const user_validation_1 = require("./user.validation");
const multer_config_1 = __importDefault(require("../../common/multer/multer.config"));
const multer_middleware_1 = require("../../Middleware/multer.middleware");
const multer_enum_1 = require("../../common/enums/multer.enum");
const userRouter = (0, express_1.Router)();
userRouter.get("/get-profile", (0, authentication_middleware_1.default)(), (0, response_middleware_1.default)(async (req, res) => {
    const result = user_service_1.default.getProfile(req.user, req.payload);
    return { data: result };
}));
userRouter.post("/rotate-token", (0, authentication_middleware_1.default)(token_enum_1.TokenTypeEnum.REFRESH), (0, response_middleware_1.default)(async (req, res) => {
    const result = await user_service_1.default.rotateToken(req.payload, req.user);
    return { data: result };
}));
userRouter.post("/logout", (0, authentication_middleware_1.default)(), (0, validation_middleware_1.default)(user_validation_1.logoutSchema), (0, response_middleware_1.default)(async (req, res) => {
    const result = await user_service_1.default.logout(req.payload, req.user, req.validateData.body.action);
    return { data: result };
}));
userRouter.post("/upload-profile-pic", (0, authentication_middleware_1.default)(), (0, multer_middleware_1.handleFileMiddleware)({
    multerMiddleware: (0, multer_config_1.default)({
        acceptedFileTypes: multer_enum_1.FileTypesEnum.image,
        fileSize: 100,
    }).single("profile-pic"),
    folderName: "User",
    acceptedFileTypes: multer_enum_1.FileTypesEnum.image,
}), (0, response_middleware_1.default)(async (req, res) => {
    const result = await user_service_1.default.uploadProfile(req.file, req.user);
    return { data: result };
}));
userRouter.post("/upload-cover-pic", (0, authentication_middleware_1.default)(), (0, multer_middleware_1.handleFileMiddleware)({
    multerMiddleware: (0, multer_config_1.default)({
        acceptedFileTypes: multer_enum_1.FileTypesEnum.image,
        fileSize: 5,
    }).array("cover-pic"), // array (not single) => req.files
    folderName: "User",
    acceptedFileTypes: multer_enum_1.FileTypesEnum.image,
}), (0, response_middleware_1.default)(async (req, res) => {
    const result = await user_service_1.default.uploadCover(req.files, req.user);
    return { data: result };
}));
exports.default = userRouter;
