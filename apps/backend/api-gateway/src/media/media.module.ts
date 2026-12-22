import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { MinioClientModule } from '@kvads/minio-client-module';
import { AuthModule, PermissionGuard } from '../auth';
import { ORGANIZATION_SERVICE_CLIENT_OPTIONS } from '../common/options';
import { PresignedUrlResolver } from './media.resolver';
import { MediaService } from './media.service';

@Module({
  imports: [
    AuthModule,
    MinioClientModule,
    ClientsModule.register([ORGANIZATION_SERVICE_CLIENT_OPTIONS]),
  ],
  providers: [PresignedUrlResolver, MediaService, PermissionGuard],
})
export class MediaModule {}
