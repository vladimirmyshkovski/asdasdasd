import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MinioClientService } from '@kvads/minio-client-module';
import { getMediaServiceError } from './media-error.helper';

const DEFAULT_BUCKET_NAME = 'bucket';
const MAX_OBJECT_NAME_LENGTH = 200;
const TENANT_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;

export interface PresignedObjectRequest {
  organizationId: string;
  bucketName: string;
  objectName: string;
}

@Injectable()
export class MediaService {
  private readonly bucketName: string;

  constructor(
    private readonly minioClientService: MinioClientService,
    configService: ConfigService,
  ) {
    this.bucketName =
      configService.get<string>('MINIO_BUCKET_NAME') || DEFAULT_BUCKET_NAME;
  }

  async presignedPutObject(request: PresignedObjectRequest): Promise<string> {
    const key = this.resolveObjectKey(request);
    try {
      return await this.minioClientService.presignedPutObject(key);
    } catch (error) {
      throw getMediaServiceError(error);
    }
  }

  async presignedGetObject(request: PresignedObjectRequest): Promise<string> {
    const key = this.resolveObjectKey(request);
    try {
      return await this.minioClientService.presignedGetObject(key);
    } catch (error) {
      throw getMediaServiceError(error);
    }
  }

  private resolveObjectKey(request: PresignedObjectRequest): {
    bucketName: string;
    objectName: string;
  } {
    const { organizationId, bucketName, objectName } = request;
    if (bucketName !== this.bucketName) {
      throw new BadRequestException('Bucket is not allowed');
    }
    if (
      typeof organizationId !== 'string' ||
      !TENANT_ID_PATTERN.test(organizationId)
    ) {
      throw new ForbiddenException('Organization ID not found in context');
    }
    if (!this.isValidObjectName(objectName)) {
      throw new BadRequestException('Invalid object name');
    }
    return {
      bucketName: this.bucketName,
      objectName: `${organizationId}/${objectName}`,
    };
  }

  private isValidObjectName(objectName: string): boolean {
    if (typeof objectName !== 'string') {
      return false;
    }
    if (objectName.length === 0 || objectName.length > MAX_OBJECT_NAME_LENGTH) {
      return false;
    }
    if (objectName === '.' || objectName === '..') {
      return false;
    }
    if (objectName.includes('/') || objectName.includes('\\')) {
      return false;
    }
    if (CONTROL_CHAR_PATTERN.test(objectName)) {
      return false;
    }
    return true;
  }
}
