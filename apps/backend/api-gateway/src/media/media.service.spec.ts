import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MinioClientService } from '@kvads/minio-client-module';
import { MediaService } from './media.service';

const ORG_ID = '00000000-0000-4000-8000-000000000002';

describe('MediaService', () => {
  const presignedPutObject = jest.fn();
  const presignedGetObject = jest.fn();
  const minioClientService = {
    presignedPutObject,
    presignedGetObject,
  } as unknown as MinioClientService;

  function build(bucketName?: string) {
    const configService = {
      get: jest.fn((key: string) =>
        key === 'MINIO_BUCKET_NAME' ? bucketName : undefined,
      ),
    } as unknown as ConfigService;
    return new MediaService(minioClientService, configService);
  }

  beforeEach(() => {
    jest.clearAllMocks();
    presignedPutObject.mockResolvedValue('put-url');
    presignedGetObject.mockResolvedValue('get-url');
  });

  it('scopes the object key to the organization for PUT', async () => {
    const service = build('bucket');

    await expect(
      service.presignedPutObject({
        organizationId: ORG_ID,
        bucketName: 'bucket',
        objectName: 'photo.png',
      }),
    ).resolves.toBe('put-url');
    expect(presignedPutObject).toHaveBeenCalledWith({
      bucketName: 'bucket',
      objectName: `${ORG_ID}/photo.png`,
    });
  });

  it('scopes the object key to the organization for GET', async () => {
    const service = build();

    await expect(
      service.presignedGetObject({
        organizationId: ORG_ID,
        bucketName: 'bucket',
        objectName: 'photo.png',
      }),
    ).resolves.toBe('get-url');
    expect(presignedGetObject).toHaveBeenCalledWith({
      bucketName: 'bucket',
      objectName: `${ORG_ID}/photo.png`,
    });
  });

  it('uses MINIO_BUCKET_NAME as the allowlisted bucket', async () => {
    const service = build('media');

    await service.presignedPutObject({
      organizationId: ORG_ID,
      bucketName: 'media',
      objectName: 'photo.png',
    });
    expect(presignedPutObject).toHaveBeenCalledWith({
      bucketName: 'media',
      objectName: `${ORG_ID}/photo.png`,
    });
  });

  it('rejects any bucket other than the allowlisted one', async () => {
    const service = build('bucket');

    await expect(
      service.presignedPutObject({
        organizationId: ORG_ID,
        bucketName: 'other',
        objectName: 'photo.png',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(presignedPutObject).not.toHaveBeenCalled();
  });

  it.each([
    '',
    '.',
    '..',
    'nested/photo.png',
    'nested\\photo.png',
    'photo\u0000.png',
    'photo\n.png',
    'a'.repeat(201),
  ])('rejects invalid object name %p', async (objectName) => {
    const service = build('bucket');

    await expect(
      service.presignedPutObject({
        organizationId: ORG_ID,
        bucketName: 'bucket',
        objectName,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(presignedPutObject).not.toHaveBeenCalled();
  });

  it.each(['', '../other', 'org/../other', 'org with spaces'])(
    'rejects invalid organization id %p',
    async (organizationId) => {
      const service = build('bucket');

      await expect(
        service.presignedPutObject({
          organizationId,
          bucketName: 'bucket',
          objectName: 'photo.png',
        }),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(presignedPutObject).not.toHaveBeenCalled();
    },
  );

  it('maps MinIO errors to domain HTTP exceptions', async () => {
    const service = build('bucket');
    const request = {
      organizationId: ORG_ID,
      bucketName: 'bucket',
      objectName: 'photo.png',
    };

    presignedPutObject.mockRejectedValueOnce({
      code: 'AccessDenied',
      message: 'Access Denied',
    });
    await expect(service.presignedPutObject(request)).rejects.toBeInstanceOf(
      ForbiddenException,
    );

    presignedGetObject.mockRejectedValueOnce({ code: 'NoSuchKey' });
    await expect(service.presignedGetObject(request)).rejects.toBeInstanceOf(
      NotFoundException,
    );

    presignedPutObject.mockRejectedValueOnce(new Error('connection reset'));
    await expect(service.presignedPutObject(request)).rejects.toBeInstanceOf(
      BadGatewayException,
    );
  });
});
