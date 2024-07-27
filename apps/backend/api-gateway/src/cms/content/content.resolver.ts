import { UseGuards } from '@nestjs/common';
import { Resolver, Args, Query, Mutation } from '@nestjs/graphql';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { CreateContentInput, ContentModel } from './models';
import { ContentService } from './content.service';
import { GraphQLError } from 'graphql';

@Resolver((of: any) => ContentModel)
export class ContentResolver {
  constructor(private readonly contentService: ContentService) {}

  @Mutation((returns) => ContentModel)
  @UseGuards(GqlAuthGuard)
  async createContent(
    @Args('createContentData') input: CreateContentInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<ContentModel> {
    const { account } = user;
    const { success, error } = await this.contentService.createContent(input);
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

  @Query((returns) => ContentModel)
  @UseGuards(GqlAuthGuard)
  async getContentById(@Args('id', { type: () => String }) id: string) {
    return await this.contentService.getContentById({
      id,
    });
  }
}
