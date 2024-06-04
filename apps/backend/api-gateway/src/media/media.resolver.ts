import { Resolver, Query, Args } from '@nestjs/graphql';
import { GqlAuthGuard } from '../auth/guards';
import { Auth } from '../auth/auth.decorators';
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
    @Auth() auth: { token: string; account: string },
  ) {
    const { account } = auth;
    return this.minioClientService.getPresignedUrl({
      ...input,
      account,
    });
  }
}
