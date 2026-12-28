import { Module } from '@nestjs/common';
import { MinioModule } from 'nestjs-minio-client';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MinioClientService } from './minio-client.service';

export function parseMinioUseSsl(raw: string | undefined): boolean {
  if (raw === undefined || raw === '') {
    return false;
  }
  if (raw === 'true') {
    return true;
  }
  if (raw === 'false') {
    return false;
  }
  throw new Error(`MINIO_USE_SSL must be "true" or "false", got "${raw}"`);
}

@Module({
  imports: [
    ConfigModule,
    MinioModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const accessKey = configService.get<string>('MINIO_ACCESS_KEY');
        const secretKey = configService.get<string>('MINIO_SECRET_KEY');
        if (!accessKey || !secretKey) {
          throw new Error('MINIO_ACCESS_KEY and MINIO_SECRET_KEY are required');
        }
        return {
          endPoint: configService.get('MINIO_ENDPOINT', '127.0.0.1'),
          port: parseInt(configService.get('MINIO_PORT', '9000'), 10),
          useSSL: parseMinioUseSsl(configService.get<string>('MINIO_USE_SSL')),
          accessKey,
          secretKey,
          signatureVersion: 'v4',
        };
      },
    }),
  ],
  providers: [MinioClientService],
  exports: [MinioClientService],
})
export class MinioClientModule {}
