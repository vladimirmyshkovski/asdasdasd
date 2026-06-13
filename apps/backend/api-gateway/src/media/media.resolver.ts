import { Args, Query, Resolver } from '@nestjs/graphql';
import { MinioClientService } from '@kvads/minio-client-module';
import { GqlAuthGuard } from '../auth/guards';
import { GqlUser } from '../auth';
import { UseGuards } from '@nestjs/common';
import {
  PresignedGetObjectInput,
  PresignedPutObjectInput,
  PresignedUrl,
} from './models';

@Resolver((_of: any) => PresignedUrl)
export class PresignedUrlResolver {
  constructor(private readonly minioClientService: MinioClientService) {}

  @Query((_returns) => PresignedUrl)
  @UseGuards(GqlAuthGuard)
  async presignedGetObject(
    @Args('presignedGetObject') input: PresignedGetObjectInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const url = await this.minioClientService.presignedGetObject({
      ...input,
      account,
    });
    return { url };
  }

  @Query((_returns) => PresignedUrl)
  @UseGuards(GqlAuthGuard)
  async presignedPutObject(
    @Args('presignedPutObject') input: PresignedPutObjectInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const url = await this.minioClientService.presignedPutObject({
      ...input,
      account,
    });
    return { url };
  }
}
