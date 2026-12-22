import { Args, Context, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { GqlAuthGuard, PermissionGuard, RequirePermission } from '../auth';
import { MediaService } from './media.service';
import {
  PresignedGetObjectInput,
  PresignedPutObjectInput,
  PresignedUrl,
} from './models';

interface MediaGqlContext {
  req?: { organizationId?: string };
}

@Resolver(() => PresignedUrl)
export class PresignedUrlResolver {
  constructor(private readonly mediaService: MediaService) {}

  @Query(() => PresignedUrl)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('MediaRead')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async presignedGetObject(
    @Args('presignedGetObject') input: PresignedGetObjectInput,
    @Context() context: MediaGqlContext,
  ) {
    const url = await this.mediaService.presignedGetObject({
      ...input,
      organizationId: context.req?.organizationId ?? '',
    });
    return { url };
  }

  @Query(() => PresignedUrl)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('MediaUpload')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async presignedPutObject(
    @Args('presignedPutObject') input: PresignedPutObjectInput,
    @Context() context: MediaGqlContext,
  ) {
    const url = await this.mediaService.presignedPutObject({
      ...input,
      organizationId: context.req?.organizationId ?? '',
    });
    return { url };
  }
}
