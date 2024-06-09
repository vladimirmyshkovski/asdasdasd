import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MinioModule, MinioService } from 'nestjs-minio-client';
import { join } from 'path';
import { AuthModule, HealthModule, TelegramModule, config } from './';
import { MinioConfig } from './common/configs/config.interface';
import { MediaModule } from './media/media.module';
import { CmsModule } from './cms/cms.module';

@Module({
  imports: [
    AuthModule,
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    CmsModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      include: [TelegramModule],
      playground: process.env.NODE_ENV?.startsWith('dev'),
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      installSubscriptionHandlers: true,
    }),
    /*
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
    MediaModule,
    */
    TelegramModule,
    HealthModule,
  ],
})
export class AppModule {}
