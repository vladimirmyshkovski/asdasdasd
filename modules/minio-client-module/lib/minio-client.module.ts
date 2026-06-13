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
          endPoint: configService.get('MINIO_ENDPOINT', '127.0.0.1'),
          port: parseInt(configService.get('MINIO_PORT', '9000')),
          useSSL: false,
          accessKey: configService.get(
            'MINIO_ACCESS_KEY',
            'Vl35TlbT50lr6wqgW85U',
          ),
          secretKey: configService.get(
            'MINIO_SECRET_KEY',
            'AbWNafoxGSAKjlu1if9f2Pdm2PiUb7C1iOoCY1yM',
          ),
          signatureVersion: 'v4',
        };
      },
    }),
  ],
  providers: [MinioClientService],
  exports: [MinioClientService],
})
export class MinioClientModule {}
