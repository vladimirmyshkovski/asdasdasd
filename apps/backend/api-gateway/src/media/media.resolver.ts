import { Args, Context, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard, PermissionGuard } from '../auth/guards';
import { MediaService } from './media.service';
import {
  PresignedGetObjectInput,
  PresignedPutObjectInput,
  PresignedUrl,
} from './models';

@Resolver(() => PresignedUrl)
export class PresignedUrlResolver {
  constructor(private readonly mediaService: MediaService) {}

  @Query(() => PresignedUrl)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async presignedGetObject(
    @Args('presignedGetObject') input: PresignedGetObjectInput,
    @Context() context: { req?: { organizationId?: string } },
  ) {
    const url = await this.mediaService.presignedGetObject({
      ...input,
      organizationId: context.req?.organizationId ?? '',
    });
    return { url };
  }

  @Query(() => PresignedUrl)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async presignedPutObject(
    @Args('presignedPutObject') input: PresignedPutObjectInput,
    @Context() context: { req?: { organizationId?: string } },
  ) {
    const url = await this.mediaService.presignedPutObject({
      ...input,
      organizationId: context.req?.organizationId ?? '',
    });
    return { url };
  }
}
