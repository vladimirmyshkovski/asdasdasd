import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAuthGuard } from '../../auth';
import { ContentModel, CreateContentInput } from './models';
import { ContentService } from './content.service';
import { GraphQLError } from 'graphql';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

// @Logger()
@Resolver(() => ContentModel)
export class ContentResolver {
  constructor(private readonly contentService: ContentService) {}

  @Mutation(() => ContentModel)
  @UseGuards(GqlAuthGuard)
  async createContent(
    @Args('createContentData') input: CreateContentInput,
  ): Promise<ContentModel> {
    const { success } = await this.contentService.createContent(input);
    if (success) {
      const id = success.id as string;
      const content = await this.contentService.getContentById({ id });
      if (content.success) {
        return {
          id,
          versionId: '1',
          raw: content.success.raw,
          createdAt: new Date(),
          updatedAt: new Date(),
          isDeleted: false,
        };
      }
    }
    throw new GraphQLError('');
  }

  @Query(() => ContentModel)
  @UseGuards(GqlAuthGuard)
  async getContentById(@Args('id', { type: () => String }) id: string) {
    return await this.contentService.getContentById({
      id,
    });
  }
}
