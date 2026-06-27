import { Injectable } from '@nestjs/common';
import { MinioService } from 'nestjs-minio-client';
import { ItemBucketMetadata } from 'minio';

/** Mirrors the internal minio type removed from the public API in minio@7 */
interface UploadedObjectInfo {
  etag: string;
  versionId: string | null;
}

@Injectable()
export class MinioClientService {
  constructor(private readonly minioService: MinioService) {}

  async presignedPutObject(request: {
    account: string;
    bucketName: string;
    objectName: string;
  }): Promise<string> {
    const { bucketName, objectName } = request;
    const expiry = await this.getExpiry();
    return this.minioService.client.presignedPutObject(
      bucketName,
      objectName,
      expiry,
    );
  }

  async putObject(request: {
    account: string;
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
    account: string;
    bucketName: string;
    objectName: string;
  }): Promise<string> {
    const { bucketName, objectName } = request;
    const expiry = await this.getExpiry();
    return this.minioService.client.presignedGetObject(
      bucketName,
      objectName,
      expiry,
    );
  }

  private async getExpiry(): Promise<number> {
    const expiry = 1000 * 60 * 5;
    return expiry;
  }
}
