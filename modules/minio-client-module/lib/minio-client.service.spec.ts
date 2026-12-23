import { ConfigService } from '@nestjs/config';
import { MinioService } from 'nestjs-minio-client';
import { MinioClientService } from './minio-client.service';

describe('MinioClientService', () => {
  const presignedPutObject = jest.fn();
  const presignedGetObject = jest.fn();
  const minioService = {
    client: { presignedPutObject, presignedGetObject },
  } as unknown as MinioService;

  function build(ttl?: string) {
    const configService = {
      get: jest.fn(() => ttl),
    } as unknown as ConfigService;
    return new MinioClientService(minioService, configService);
  }

  beforeEach(() => {
    jest.clearAllMocks();
    presignedPutObject.mockResolvedValue('put-url');
    presignedGetObject.mockResolvedValue('get-url');
  });

  it('defaults to a 300 second (5 minute) expiry', async () => {
    await expect(
      build().presignedPutObject({ bucketName: 'bucket', objectName: 'a.png' }),
    ).resolves.toBe('put-url');
    expect(presignedPutObject).toHaveBeenCalledWith('bucket', 'a.png', 300);
  });

  it('passes the configured expiry in seconds', async () => {
    await expect(
      build('900').presignedGetObject({
        bucketName: 'bucket',
        objectName: 'a.png',
      }),
    ).resolves.toBe('get-url');
    expect(presignedGetObject).toHaveBeenCalledWith('bucket', 'a.png', 900);
  });

  it.each(['0', '59', '901', '1.5', 'abc'])(
    'rejects invalid MINIO_PRESIGNED_TTL_SECONDS=%s',
    (ttl) => {
      expect(() => build(ttl)).toThrow(
        /MINIO_PRESIGNED_TTL_SECONDS must be an integer between 60 and 900/,
      );
    },
  );
});
