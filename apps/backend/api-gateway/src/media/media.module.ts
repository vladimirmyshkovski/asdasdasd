import { Module } from '@nestjs/common';
import { PresignedUrlResolver } from './media.resolver';
import { AuthModule } from '../auth';
import { MinioClientModule } from '@kvads/minio-client-module';

@Module({
  imports: [AuthModule, MinioClientModule],
  providers: [PresignedUrlResolver],
})
export class MediaModule {}
