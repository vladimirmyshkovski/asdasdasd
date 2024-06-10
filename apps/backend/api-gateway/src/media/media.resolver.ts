import { Resolver, Query, Args, Mutation } from '@nestjs/graphql';
import { MinioClientService } from '@kvads/minio-client-module';
import { GqlAuthGuard } from '../auth/guards';
import { GqlUser } from '../auth';
import { UseGuards } from '@nestjs/common';
import {
  PresignedPutObjectInput,
  PresignedGetObjectInput,
  PresignedUrl,
} from './models';

@Resolver((of: any) => PresignedUrl)
export class PresignedUrlResolver {
  constructor(private readonly minioClientService: MinioClientService) {}

  @Query((returns) => PresignedUrl)
  @UseGuards(GqlAuthGuard)
  async presignedGetObject(
    @Args('presignedGetObject') input: PresignedGetObjectInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    return this.minioClientService.presignedGetObject({
      ...input,
      account,
    });
  }

  @Mutation((returns) => PresignedUrl)
  @UseGuards(GqlAuthGuard)
  async presignedPutObject(
    @Args('presignedPutObject') input: PresignedPutObjectInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    return this.minioClientService.presignedPutObject({
      ...input,
      account,
    });
  }
}
