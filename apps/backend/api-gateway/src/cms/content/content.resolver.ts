import { UseGuards } from '@nestjs/common';
import { Resolver, Args, Query, Mutation } from '@nestjs/graphql';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { CreateContentInput, ContentModel } from './models';
import { ContentService } from './content.service';

@Resolver((of: any) => ContentModel)
export class ContentResolver {
  constructor(private readonly contentService: ContentService) {}

  @Mutation((returns) => ContentModel)
  @UseGuards(GqlAuthGuard)
  async createContent(
    @Args('createContentData') input: CreateContentInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    return this.contentService.createContent(input);
  }

  @Query((returns) => ContentModel)
  @UseGuards(GqlAuthGuard)
  async getContentById(@Args('id', { type: () => String }) id: string) {
    return await this.contentService.getContentById({
      id,
    });
  }
}
