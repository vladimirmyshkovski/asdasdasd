import { Module } from '@nestjs/common';
import { PresignedUrlResolver } from './media.resolver';
import { AuthModule } from '../auth';
import { MinioClientModule } from '@kvads/minio-client-module';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [AuthModule, MinioClientModule],
  providers: [JwtService, PresignedUrlResolver],
})
export class MediaModule {}
