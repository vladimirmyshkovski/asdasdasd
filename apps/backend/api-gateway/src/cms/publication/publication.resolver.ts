import { UseGuards } from '@nestjs/common';
import {
  Resolver,
  Args,
  Query,
  Mutation,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import { TelegramChannelService } from '../../telegram';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { PlanModel, PlanService } from '../plan';
import { ContentService } from '../content';
import { CreatePublicationInput, PublicationModel } from './models';
import { PublicationService } from './publication.service';

@Resolver((of: any) => PublicationModel)
export class PublicationResolver {
  constructor(
    private readonly planService: PlanService,
    private readonly publicationService: PublicationService,
    private readonly contentService: ContentService,
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Mutation((returns) => PublicationModel)
  @UseGuards(GqlAuthGuard)
  async createPublication(
    @Args('createPublicationData') input: CreatePublicationInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    console.log('input in createPublicationData', input);
    try {
      return this.publicationService.createPublication(input);
    } catch (error) {
      console.error('error', error);
      throw new GraphQLError('ERROR!!!!');
    }
  }

  @Mutation((returns) => PublicationModel)
  @UseGuards(GqlAuthGuard)
  async publishPublicationById(@Args('id', { type: () => String }) id: string) {
    return await this.publicationService.publishPublicationById({
      id,
    });
  }

  @Mutation((returns) => PublicationModel)
  @UseGuards(GqlAuthGuard)
  async deletePublicationById(@Args('id', { type: () => String }) id: string) {
    return await this.publicationService.deletePublicationById({
      id,
    });
  }

  @Query((returns) => PublicationModel)
  @UseGuards(GqlAuthGuard)
  async getPublicationById(@Args('id', { type: () => String }) id: string) {
    const { success, error } = await this.publicationService.getPublicationById(
      {
        id,
      },
    );
    return success;
  }

  @Query((returns) => [PublicationModel])
  @UseGuards(GqlAuthGuard)
  async getPublicationsByPlanId(
    @Args('planId', { type: () => String }) planId: string,
    @Args('offset', { type: () => Number, nullable: true }) offset: number,
    @Args('limit', { type: () => Number, nullable: true }) limit: number,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const { success, error } =
      await this.publicationService.getPublicationsByPlanId({
        planId,
        offset,
        limit,
      });
    return success?.publications || [];
  }

  @ResolveField((returns) => PlanModel)
  @UseGuards(GqlAuthGuard)
  async plan(
    @Parent() publication: PublicationModel,
    @GqlUser() user: { token: string; account: string },
  ) {
    console.log('publication in plan', publication);
    const {
      plan: { id },
    } = publication;
    console.log('id in plan', id);
    if (id) {
      const { success, error } = await this.planService.getPlanById({
        id,
      });
      console.log('success in plan', success);
      console.log('error in plan', error);
      if (success) {
        return { id, ...success };
      }
    }
  }

  @ResolveField((returns) => PlanModel)
  @UseGuards(GqlAuthGuard)
  async content(
    @Parent() publication: PublicationModel,
    @GqlUser() user: { token: string; account: string },
  ) {
    const {
      content: { id },
    } = publication;
    const { success, error } = await this.contentService.getContentById({
      id,
    });
    console.log('success in content', success);
    console.log('error in content', error);
    if (success) {
      return success;
    }
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async channel(
    @Parent() publication: PublicationModel,
    @GqlUser() user: { token: string; account: string },
  ) {
    const id = publication.channelId;

    if (id) {
      const { success, error } =
        await this.telegramChannelService.getTelegramChannelById({
          id,
        });
      if (success) {
        return success;
      }
    }
  }
}
