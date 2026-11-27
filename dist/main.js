"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const promises_1 = require("node:stream/promises");
const cors_1 = __importDefault(require("cors"));
const config_1 = require("./config/config");
const error_middleware_1 = __importDefault(require("./Middleware/error.middleware"));
const notFound_middleware_1 = __importDefault(require("./Middleware/notFound.middleware"));
const auth_controller_1 = __importDefault(require("./Module/Authentication/auth.controller"));
const user_controller_1 = __importDefault(require("./Module/User/user.controller"));
const connection_db_1 = require("./DB/connection.db");
const s3_service_1 = __importDefault(require("./common/services/s3.service"));
async function bootstrap() {
    const app = (0, express_1.default)();
    app.use(
    // cors options are collapsed in the lecture screenshot => default (allow all) like the reference
    (0, cors_1.default)(), express_1.default.json());
    app.use("/assets", express_1.default.static("./assets"));
    await (0, connection_db_1.dbConnection)();
    app.use("/auth", auth_controller_1.default);
    app.use("/user", user_controller_1.default);
    // e.g. /uploads/SOCIAL_MEDIA_C48/<userId>/profilePic/<uuid>_pic.png?isDownloadable=true&filename=me.png
    app.get("/uploads/*Key", async (req, res) => {
        const Key = req.params.Key.join("/");
        const filename = req.query.filename || req.params.Key[req.params.Key.length - 1];
        const fileContent = await s3_service_1.default.getAsset({ Key });
        if (req.query.isDownloadable == "true") {
            res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        }
        await (0, promises_1.pipeline)(fileContent, res);
    });
    app.all("{/*dummy}", notFound_middleware_1.default);
    app.use(error_middleware_1.default);
    app.listen(config_1.PORT, () => console.log(`Example app listening on port ${config_1.PORT}!`));
}
bootstrap();
