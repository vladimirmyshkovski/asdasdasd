import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MinioService } from 'nestjs-minio-client';
import { ItemBucketMetadata } from 'minio';

/** Mirrors the internal minio type removed from the public API in minio@7 */
interface UploadedObjectInfo {
  etag: string;
  versionId: string | null;
}

const DEFAULT_PRESIGNED_TTL_SECONDS = 300;
const MIN_PRESIGNED_TTL_SECONDS = 60;
const MAX_PRESIGNED_TTL_SECONDS = 900;

@Injectable()
export class MinioClientService {
  private readonly expirySeconds: number;

  constructor(
    private readonly minioService: MinioService,
    configService: ConfigService,
  ) {
    const raw =
      configService.get<string>('MINIO_PRESIGNED_TTL_SECONDS') ??
      String(DEFAULT_PRESIGNED_TTL_SECONDS);
    const ttlSeconds = Number(raw);
    if (
      !Number.isInteger(ttlSeconds) ||
      ttlSeconds < MIN_PRESIGNED_TTL_SECONDS ||
      ttlSeconds > MAX_PRESIGNED_TTL_SECONDS
    ) {
      throw new Error(
        `MINIO_PRESIGNED_TTL_SECONDS must be an integer between ` +
          `${MIN_PRESIGNED_TTL_SECONDS} and ${MAX_PRESIGNED_TTL_SECONDS} ` +
          `seconds, got "${raw}"`,
      );
    }
    this.expirySeconds = ttlSeconds;
  }

  async presignedPutObject(request: {
    bucketName: string;
    objectName: string;
  }): Promise<string> {
    const { bucketName, objectName } = request;
    return this.minioService.client.presignedPutObject(
      bucketName,
      objectName,
      this.expirySeconds,
    );
  }

  async putObject(request: {
    bucketName: string;
    objectName: string;
    buffer: Buffer;
    size: number;
    contentType: string;
  }): Promise<UploadedObjectInfo> {
    const { bucketName, objectName, buffer, size, contentType } = request;

    // eslint-disable-next-line @typescript-eslint/naming-convention
    const metadata: ItemBucketMetadata = { 'Content-Type': contentType };

    return this.minioService.client.putObject(
      bucketName,
      objectName,
      buffer,
      size,
      metadata,
    );
  }

  async presignedGetObject(request: {
    bucketName: string;
    objectName: string;
  }): Promise<string> {
    const { bucketName, objectName } = request;
    return this.minioService.client.presignedGetObject(
      bucketName,
      objectName,
      this.expirySeconds,
    );
  }
}
