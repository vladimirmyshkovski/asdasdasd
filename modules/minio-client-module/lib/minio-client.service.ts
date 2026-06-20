import { Injectable } from '@nestjs/common';
import { MinioService } from 'nestjs-minio-client';
import { UploadedObjectInfo, ItemBucketMetadata } from 'minio';

@Injectable()
export class MinioClientService {
  constructor(private readonly minioService: MinioService) {}

  async presignedPutObject(request: {
    account: string;
    bucketName: string;
    objectName: string;
  }): Promise<string> {
    return new Promise(async (resolve, reject) => {
      const { bucketName, objectName } = request;
      const expiry = await this.getExpiry();
      const callback = (error: Error | null, url: string) => {
        if (!error) {
          return resolve(url);
        }
        console.error('error', error);
        reject(error);
      };

      return this.minioService.client.presignedPutObject(
        bucketName,
        objectName,
        expiry,
        callback,
      );
    });
  }

  async putObject(request: {
    account: string;
    bucketName: string;
    objectName: string;
    buffer: Buffer;
    size: number;
    contentType: string;
  }): Promise<UploadedObjectInfo> {
    return new Promise(async (resolve, reject) => {
      const { bucketName, objectName, buffer, size, contentType } = request;
      const callback = (error: Error | null, objInfo: UploadedObjectInfo) => {
        if (!error) {
          return resolve(objInfo);
        }
        console.error('error', error);
        reject(error);
      };

      // eslint-disable-next-line @typescript-eslint/naming-convention
      const metadata: ItemBucketMetadata = { 'Content-Type': contentType };

      return this.minioService.client.putObject(
        bucketName,
        objectName,
        buffer,
        size,
        metadata,
        callback,
      );
    });
  }

  async presignedGetObject(request: {
    account: string;
    bucketName: string;
    objectName: string;
  }): Promise<string> {
    return new Promise(async (resolve, reject) => {
      const { bucketName, objectName } = request;
      const expiry = await this.getExpiry();
      const callback = (error: Error | null, url: string) => {
        if (!error) {
          return resolve(url);
        }
        console.error('error', error);
        reject(error);
      };

      return this.minioService.client.presignedGetObject(
        bucketName,
        objectName,
        expiry,
        callback,
      );
    });
  }

  private async getExpiry(): Promise<number> {
    const expiry = 1000 * 60 * 5;
    return expiry;
  }
}
