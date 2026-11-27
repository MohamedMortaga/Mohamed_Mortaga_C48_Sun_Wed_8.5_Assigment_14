import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  ObjectCannedACL,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { randomUUID } from "node:crypto";
import {
  APP_NAME,
  AWS_REGION,
  S3_ACCESS_KEY,
  S3_BUCKET_NAME,
  S3_SECRET_ACCESS_KEY,
} from "../../config/config";
import { MulterFileType } from "../types/multer.type";
import { BadRequestException } from "../types/exceptions";

export class S3Service {
  private _client: S3Client;

  constructor() {
    // keys come from .env (never hardcode them in the code)
    this._client = new S3Client({
      region: AWS_REGION,
      credentials: {
        accessKeyId: S3_ACCESS_KEY,
        secretAccessKey: S3_SECRET_ACCESS_KEY,
      },
    });
  }

  private _getAssetKey({ path, file }: { path: string; file: MulterFileType }) {
    return `${APP_NAME}/${path}/${randomUUID()}_${file.originalname}`;
  }

  async uploadAsset({
    Bucket = S3_BUCKET_NAME,
    path,
    file,
    ACL = ObjectCannedACL.private,
  }: {
    Bucket?: string;
    path: string;
    file: MulterFileType;
    ACL?: ObjectCannedACL;
  }) {
    const command = new PutObjectCommand({
      Bucket,
      Key: this._getAssetKey({ path, file }),
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL,
    });

    await this._client.send(command);

    if (!command.input.Key) {
      throw new BadRequestException("Uploading Failed");
    }

    return command.input.Key;
  }

  async getAsset({
    Bucket = S3_BUCKET_NAME,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }) {
    if (!Key) {
      throw new BadRequestException("Asset Key is required");
    }

    const command = new GetObjectCommand({
      Bucket,
      Key,
    });

    const result = await this._client.send(command);
    return result.Body;
  }

  async deleteAsset({
    Bucket = S3_BUCKET_NAME,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }) {
    const command = new DeleteObjectCommand({
      Bucket,
      Key,
    });

    if (!command.input.Key) {
      throw new BadRequestException("deleting Failed");
    }

    await this._client.send(command);
  }

  async deleteAssets({
    Bucket = S3_BUCKET_NAME,
    Keys,
  }: {
    Bucket?: string;
    Keys: string[];
  }) {
    const command = new DeleteObjectsCommand({
      Bucket,
      Delete: {
        Objects: Keys.map((Key) => {
          return { Key };
        }),
      },
    });

    await this._client.send(command);
  }

  async listKeys({
    Bucket = S3_BUCKET_NAME,
    Prefix,
  }: {
    Bucket?: string;
    Prefix: string;
  }) {
    const command = new ListObjectsV2Command({
      Bucket,
      Prefix,
    });

    return await this._client.send(command);
  }

  // multipart upload (file is split into parts and uploaded in parallel)
  async uploadLargeAsset({
    Bucket = S3_BUCKET_NAME,
    path,
    file,
    ACL = ObjectCannedACL.private,
    partSize = 5, // MB (S3 minimum part size is 5MB)
  }: {
    Bucket?: string;
    path: string;
    file: MulterFileType;
    ACL?: ObjectCannedACL;
    partSize?: number;
  }): Promise<string> {
    const parallelUploads3 = new Upload({
      client: this._client,
      params: {
        Bucket,
        Key: this._getAssetKey({ path, file }),
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL,
      },
      queueSize: 4,
      partSize: 1024 * 1024 * partSize,
    });

    parallelUploads3.on("httpUploadProgress", (progress) => {
      console.log(
        `file uploading... ${((progress.loaded || 0) / (progress.total || 1)) * 100}%`,
      );
    });

    const result = await parallelUploads3.done();

    if (!result.Key) {
      throw new BadRequestException("Uploading Failed");
    }

    return result.Key;
  }

  async uploadAssets({
    Bucket = S3_BUCKET_NAME,
    path,
    files,
    ACL = ObjectCannedACL.private,
  }: {
    Bucket?: string;
    path: string;
    files: MulterFileType[];
    ACL?: ObjectCannedACL;
  }) {
    return await Promise.all(
      files.map((file) => this.uploadAsset({ Bucket, file, path, ACL })),
    );
  }
}

export default new S3Service();
