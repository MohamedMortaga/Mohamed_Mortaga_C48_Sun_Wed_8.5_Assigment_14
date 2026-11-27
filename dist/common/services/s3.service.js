"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3Service = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const node_crypto_1 = require("node:crypto");
const config_1 = require("../../config/config");
const exceptions_1 = require("../types/exceptions");
class S3Service {
    _client;
    constructor() {
        // keys come from .env (never hardcode them in the code)
        this._client = new client_s3_1.S3Client({
            region: config_1.AWS_REGION,
            credentials: {
                accessKeyId: config_1.S3_ACCESS_KEY,
                secretAccessKey: config_1.S3_SECRET_ACCESS_KEY,
            },
        });
    }
    _getAssetKey({ path, file }) {
        return `${config_1.APP_NAME}/${path}/${(0, node_crypto_1.randomUUID)()}_${file.originalname}`;
    }
    async uploadAsset({ Bucket = config_1.S3_BUCKET_NAME, path, file, ACL = client_s3_1.ObjectCannedACL.private, }) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: this._getAssetKey({ path, file }),
            Body: file.buffer,
            ContentType: file.mimetype,
            ACL,
        });
        await this._client.send(command);
        if (!command.input.Key) {
            throw new exceptions_1.BadRequestException("Uploading Failed");
        }
        return command.input.Key;
    }
    async getAsset({ Bucket = config_1.S3_BUCKET_NAME, Key, }) {
        if (!Key) {
            throw new exceptions_1.BadRequestException("Asset Key is required");
        }
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key,
        });
        const result = await this._client.send(command);
        return result.Body;
    }
    async deleteAsset({ Bucket = config_1.S3_BUCKET_NAME, Key, }) {
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket,
            Key,
        });
        if (!command.input.Key) {
            throw new exceptions_1.BadRequestException("deleting Failed");
        }
        await this._client.send(command);
    }
    async deleteAssets({ Bucket = config_1.S3_BUCKET_NAME, Keys, }) {
        const command = new client_s3_1.DeleteObjectsCommand({
            Bucket,
            Delete: {
                Objects: Keys.map((Key) => {
                    return { Key };
                }),
            },
        });
        await this._client.send(command);
    }
    async listKeys({ Bucket = config_1.S3_BUCKET_NAME, Prefix, }) {
        const command = new client_s3_1.ListObjectsV2Command({
            Bucket,
            Prefix,
        });
        return await this._client.send(command);
    }
    // multipart upload (file is split into parts and uploaded in parallel)
    async uploadLargeAsset({ Bucket = config_1.S3_BUCKET_NAME, path, file, ACL = client_s3_1.ObjectCannedACL.private, partSize = 5, // MB (S3 minimum part size is 5MB)
     }) {
        const parallelUploads3 = new lib_storage_1.Upload({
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
            console.log(`file uploading... ${((progress.loaded || 0) / (progress.total || 1)) * 100}%`);
        });
        const result = await parallelUploads3.done();
        if (!result.Key) {
            throw new exceptions_1.BadRequestException("Uploading Failed");
        }
        return result.Key;
    }
    async uploadAssets({ Bucket = config_1.S3_BUCKET_NAME, path, files, ACL = client_s3_1.ObjectCannedACL.private, }) {
        return await Promise.all(files.map((file) => this.uploadAsset({ Bucket, file, path, ACL })));
    }
}
exports.S3Service = S3Service;
exports.default = new S3Service();
