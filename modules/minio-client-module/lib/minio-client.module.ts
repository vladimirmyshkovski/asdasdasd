import { Module } from '@nestjs/common';
import { MinioModule } from 'nestjs-minio-client';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MinioClientService } from './minio-client.service';

@Module({
  imports: [
    MinioModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          endPoint: 'http://localhost', // configService.get('MINIO_ENDPOINT', 'http://localhost'),
          port: 9000, // parseInt(configService.get('MINIO_PORT', '9000')),
          useSSL: false,
          accessKey: '', // configService.get('MINIO_ACCESS_KEY', ''),
          secretKey: '', // configService.get('MINIO_SECRET_KEY', ''),
        };
      },
    }),
  ],
  providers: [MinioClientService],
  exports: [MinioClientService],
})
export class MinioClientModule {}
