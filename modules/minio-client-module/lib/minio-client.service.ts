import { Injectable } from '@nestjs/common';
import { MinioService } from 'nestjs-minio-client';

@Injectable()
export class MinioClientService {
  constructor(private readonly minioService: MinioService) {}

  async presignedPutObject(request: {
    account: string;
    bucketName: string;
    objectName: string;
  }): Promise<string> {
    return new Promise(async (resolve, reject) => {
      const { account, bucketName, objectName } = request;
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

  async presignedGetObject(request: {
    account: string;
    bucketName: string;
    objectName: string;
  }): Promise<string> {
    return new Promise(async (resolve, reject) => {
      const { account, bucketName, objectName } = request;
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
