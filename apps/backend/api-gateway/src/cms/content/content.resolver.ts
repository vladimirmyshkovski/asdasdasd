import { UseGuards } from '@nestjs/common';
import { Args, Context, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Throttle } from '@nestjs/throttler';
import { GqlAuthGuard, PermissionGuard, RequirePermission } from '@auth';
import { GqlThrottlerGuard } from '../../auth/guards/gql-throttler.guard';
import { ContentModel, CreateContentInput } from './models';
import { ContentService } from './content.service';
import { GraphQLError } from 'graphql';

// @Logger()
@UseGuards(GqlThrottlerGuard)
@Resolver(() => ContentModel)
export class ContentResolver {
  constructor(private readonly contentService: ContentService) {}

  @Mutation(() => ContentModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async createContent(
    @Args('createContentData') input: CreateContentInput,
    @Context() context: { req?: { organizationId?: string } },
  ): Promise<ContentModel> {
    const { success } = await this.contentService.createContent(input);
    if (success) {
      const id = success.id as string;
      const content = await this.contentService.getContentById({ id });
      if (content.success) {
        return {
          id,
          organizationId: context.req?.organizationId ?? '',
          versionId: '1',
          raw: content.success.raw,
          createdAt: new Date(),
          updatedAt: new Date(),
          isDeleted: false,
          messages: [],
        };
      }
    }
    throw new GraphQLError('');
  }

  @RequirePermission('CmsPostRead')
  @Query(() => ContentModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getContentById(@Args('id', { type: () => String }) id: string) {
    return await this.contentService.getContentById({
      id,
    });
  }

  @Mutation(() => ContentModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostRestore')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async restoreContent(
    @Args('id', { type: () => ID }) id: string,
    @Context() context: { req?: { organizationId?: string } },
  ): Promise<ContentModel> {
    const { success, error } = await this.contentService.restoreContentById({
      id,
      isDeleted: false,
    });
    if (success) {
      const content = await this.contentService.getContentById({ id });
      if (content.success) {
        return {
          id,
          organizationId: context.req?.organizationId ?? '',
          versionId: '1',
          raw: content.success.raw,
          createdAt: new Date(),
          updatedAt: new Date(),
          isDeleted: false,
          messages: [],
        };
      }
    }
    throw new GraphQLError(error?.message ?? 'restoreContent failed');
  }
}
