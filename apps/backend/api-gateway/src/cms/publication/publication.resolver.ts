import { UseGuards } from '@nestjs/common';
import {
  Args,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import { TelegramChannelService } from '../../telegram';
import {
  GqlAuthGuard,
  GqlUser,
  PermissionGuard,
  RequirePermission,
} from '@auth';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { PlanService } from '../plan';
import { ContentService } from '../content';
import { PlanModel } from '../plan/models';
import {
  CreatePublicationInput,
  DeletePublicationOutput,
  PublicationModel,
  UpdatePublicationInput,
} from './models';
import { PublicationService } from './publication.service';
import { getLogger } from '@kvads/common-module';

// @Logger()
@Resolver(() => PublicationModel)
export class PublicationResolver {
  private readonly logger = getLogger('PublicationResolver');

  constructor(
    private readonly planService: PlanService,
    private readonly publicationService: PublicationService,
    private readonly contentService: ContentService,
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Mutation(() => PublicationModel)
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async createPublication(
    @Args('createPublicationData') input: CreatePublicationInput,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account } = user;
    this.logger.log('createPublicationData', { ...input, account });
    try {
      const { success } =
        await this.publicationService.createPublication(input);
      if (success) {
        const { id } = success;
        const publication = await this.publicationService.getPublicationById({
          id,
        });
        return { ...publication.success };
      }
    } catch (error) {
      this.logger.error('error in createPublication', error);
      throw new GraphQLError('error in createPublication');
    }
  }

  @Mutation(() => PublicationModel)
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async updatePublicationById(
    @Args('updatePublicationData') input: UpdatePublicationInput,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account } = user;
    this.logger.log('updatePublicationData', { ...input, account });
    try {
      const isExist = await this.publicationService.getPublicationById({
        ...input,
      });
      if (isExist.success) {
        const { success, error } =
          await this.publicationService.updatePublicationById({
            ...input,
            status: isExist.success.status,
            startDate: input.startDate as string,
            endDate: input.endDate as string,
          });
        this.logger.log('success in updatePublicationById', success);
        this.logger.log('error in updatePublicationById', error);

        if (success) {
          const { id } = input;
          const publication = await this.publicationService.getPublicationById({
            id,
          });
          this.logger.log('publication in updatePublicationById', publication);
          return { ...publication.success };
        }
      }
      throw new GraphQLError('error in updatePublication');
    } catch (error) {
      this.logger.error('error in updatePublication', error);
      throw new GraphQLError('error in updatePublication');
    }
  }

  @Mutation(() => PublicationModel)
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async publishPublicationById(@Args('id', { type: () => ID }) id: string) {
    const { success } = await this.publicationService.publishPublicationById({
      id,
    });
    if (success) {
      const publication = await this.publicationService.getPublicationById({
        id,
      });
      return { ...publication.success };
    }
  }

  @Mutation(() => DeletePublicationOutput)
  @RequirePermission('CmsPostDelete')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async deletePublicationById(@Args('id', { type: () => ID }) id: string) {
    const { success } = await this.publicationService.deletePublicationById({
      id,
      isDeleted: true,
    });
    if (success) {
      const { id } = success;
      return { id };
    }
  }

  @Query(() => PublicationModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationById(@Args('id', { type: () => ID }) id: string) {
    const { success } = await this.publicationService.getPublicationById({
      id,
    });
    return success;
  }

  @Query(() => [PublicationModel])
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationsByPlanId(
    @Args('planId', { type: () => String }) planId: string,
    @Args('offset', { type: () => Number, nullable: true })
    offset?: number | undefined,
    @Args('limit', { type: () => Number, nullable: true })
    limit?: number | undefined,
  ) {
    const { success } = await this.publicationService.getPublicationsByPlanId({
      planId,
      offset,
      limit,
    });
    return success?.publications || [];
  }

  @Query(() => [PublicationModel])
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationsByChannelId(
    @Args('channelId', { type: () => String }) channelId: string,
    @Args('offset', { type: () => Number, nullable: true })
    offset?: number | undefined,
    @Args('limit', { type: () => Number, nullable: true })
    limit?: number | undefined,
  ) {
    const { success } =
      await this.publicationService.getPublicationsByChannelId({
        channelId,
        offset: offset || 0,
        limit: limit || 10,
      });
    return success?.publications || [];
  }

  @ResolveField(() => PlanModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async plan(@Parent() publication: PublicationModel) {
    const {
      plan: { id },
    } = publication;
    if (id) {
      const { success } = await this.planService.getPlanById({
        id,
      });
      if (success) {
        return { ...success };
      }
    }
  }

  @ResolveField(() => PlanModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async content(@Parent() publication: PublicationModel) {
    const {
      content: { id },
    } = publication;
    const { success } = await this.contentService.getContentById({
      id,
    });
    if (success) {
      return success;
    }
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async channel(@Parent() publication: PublicationModel) {
    const id = publication.channelId;

    if (id) {
      const { success } =
        await this.telegramChannelService.getTelegramChannelById({
          id,
        });
      if (success) {
        return success;
      }
    }
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async orders(@Parent() publication: PublicationModel) {
    return publication.orders || [];
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async startDate(@Parent() publication: PublicationModel) {
    return publication.startDate ? new Date(publication.startDate) : null;
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async endDate(@Parent() publication: PublicationModel) {
    return publication.endDate ? new Date(publication.endDate) : null;
  }
}
