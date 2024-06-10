import { Resolver, Args, Query, Mutation } from '@nestjs/graphql';
import { CreatePublicationInput, PublicationModel } from './models';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { UseGuards } from '@nestjs/common';
import { PublicationService } from './publication.service';

@Resolver((of: any) => PublicationModel)
export class PublicationResolver {
  constructor(private readonly publicationService: PublicationService) {}

  @Mutation((returns) => PublicationModel)
  @UseGuards(GqlAuthGuard)
  async createPublication(
    @Args('createPublicationData') input: CreatePublicationInput,
    @GqlUser() user: { token: string; account: string }
  ) {
    const { account } = user;
    return this.publicationService.createPublication(input);
  }

  @Query((returns) => [PublicationModel])
  @UseGuards(GqlAuthGuard)
  async getPublicationById(@Args('id', { type: () => String }) id: string) {
    return this.publicationService.getPublicationById({
      id
    });
  }

  @Query((returns) => [PublicationModel])
  @UseGuards(GqlAuthGuard)
  async getPublicationsByPlanId(@GqlUser() user: { token: string; account: string }) {
    const { account } = user;
    return this.publicationService.getPublicationsByPlanId({ id: account });
  }
}
