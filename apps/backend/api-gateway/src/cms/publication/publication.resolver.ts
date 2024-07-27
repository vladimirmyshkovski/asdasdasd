import { UseGuards } from '@nestjs/common';
import {
  Resolver,
  Args,
  Query,
  Mutation,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { PlanModel, PlanService } from '../plan';
import { CreatePublicationInput, PublicationModel } from './models';
import { PublicationService } from './publication.service';
import { GraphQLError } from 'graphql';

@Resolver((of: any) => PublicationModel)
export class PublicationResolver {
  constructor(
    private readonly planService: PlanService,
    private readonly publicationService: PublicationService,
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

  @Query((returns) => [PublicationModel])
  @UseGuards(GqlAuthGuard)
  async getPublicationById(@Args('id', { type: () => String }) id: string) {
    return await this.publicationService.getPublicationById({
      id,
    });
  }

  @Query((returns) => [PublicationModel])
  @UseGuards(GqlAuthGuard)
  async getPublicationsByPlanId(
    @Args('planId', { type: () => String }) planId: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const response = await this.publicationService.getPublicationsByPlanId({
      planId,
    });
    console.log('publications', response);
    return [];
  }

  @ResolveField((returns) => PlanModel)
  @UseGuards(GqlAuthGuard)
  async getPlan(
    @Parent() publication: PublicationModel,
    @GqlUser() user: { token: string; account: string },
  ) {
    const {
      plan: { id },
    } = publication;
    const { success, error } = await this.planService.getPlanById({
      id,
    });
    if (success) {
      return success;
    }
  }
}
