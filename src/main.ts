import express from "express";
import { pipeline } from "node:stream/promises";
import cors from "cors";
import { PORT } from "./config/config";
import globalErrMiddleware from "./Middleware/error.middleware";
import notFoundMiddleware from "./Middleware/notFound.middleware";
import authRouter from "./Module/Authentication/auth.controller";
import userRouter from "./Module/User/user.controller";
import { dbConnection } from "./DB/connection.db";
import s3Service from "./common/services/s3.service";

async function bootstrap() {
  const app = express();

  app.use(
    // cors options are collapsed in the lecture screenshot => default (allow all) like the reference
    cors(),
    express.json(),
  );
  app.use("/assets", express.static("./assets"));
  await dbConnection();

  app.use("/auth", authRouter);
  app.use("/user", userRouter);

  // e.g. /uploads/SOCIAL_MEDIA_C48/<userId>/profilePic/<uuid>_pic.png?isDownloadable=true&filename=me.png
  app.get("/uploads/*Key", async (req, res) => {
    const Key = req.params.Key.join("/");

    const filename =
      req.query.filename || req.params.Key[req.params.Key.length - 1];
    const fileContent = await s3Service.getAsset({ Key });

    if (req.query.isDownloadable == "true") {
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    }

    await pipeline(fileContent as NodeJS.ReadableStream, res);
  });

  app.all("{/*dummy}", notFoundMiddleware);

  app.use(globalErrMiddleware);

  app.listen(PORT, () => console.log(`Example app listening on port ${PORT}!`));
}

bootstrap();
