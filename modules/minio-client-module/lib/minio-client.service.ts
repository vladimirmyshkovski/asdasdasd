import { Injectable } from '@nestjs/common';
import { MinioService } from 'nestjs-minio-client';

@Injectable()
export class MinioClientService {
  constructor(private readonly minioService: MinioService) {}

  async getPresignedUrl(request: {
    account: string;
    bucketName: string;
    objectName: string;
  }) {
    const { account, bucketName, objectName } = request;
    const expiry = await this.getExpiry();
    const callback = (error: Error | null, url: string) => {
      if (!error) {
        return url;
      }
      console.error('error', error);
    };

    return this.minioService.client.presignedPutObject(
      bucketName,
      objectName,
      expiry,
      callback,
    );
  }

  private async getExpiry(): Promise<number> {
    const expiry = 1000 * 60 * 5;
    return expiry;
  }
}
