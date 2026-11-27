import mongoose from "mongoose";
import { DB_URI, DB_NAME } from "../config/config";
import { connectRedis } from "./redis.connection";

export async function dbConnection() {
  try {
    await mongoose.connect(DB_URI, { dbName: DB_NAME });
    await connectRedis();
    console.log("DB Connected");
  } catch (err) {
    console.log("DB Connection Failed");
    console.log(err);
  }
}
