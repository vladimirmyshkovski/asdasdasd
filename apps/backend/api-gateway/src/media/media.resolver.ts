import { Resolver, Query, Args } from '@nestjs/graphql';
import { GqlAuthGuard } from '../auth/guards';
import { GqlUser } from '../auth';
import { UseGuards } from '@nestjs/common';
import { GetPresignedUrlInput, PresignedUrl } from './models';
import { MinioClientService } from '@kvads/minio-client-module';

@Resolver((of: any) => PresignedUrl)
export class PresignedUrlResolver {
  constructor(private readonly minioClientService: MinioClientService) {}

  @Query((returns) => PresignedUrl)
  @UseGuards(GqlAuthGuard)
  async getPresignedUrl(
    @Args('getPreSignedUrlData') input: GetPresignedUrlInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    return this.minioClientService.getPresignedUrl({
      ...input,
      account,
    });
  }
}
