import {
  Resolver,
  Query,
  ResolveField,
  Parent,
  Args,
  Mutation,
} from '@nestjs/graphql';
import {
  CreateTelegramChannelsInput,
  TelegramChannelModel,
  UpdateTelegramChannelByIdInput,
} from './models';
import { TelegramChannelService } from './channel.service';
import { GqlAuthGuard } from '../../auth/guards';
import { GqlUser } from '../../auth';
import { UseGuards } from '@nestjs/common';
import { TelegramAppModel } from '../app';
import { GraphQLError } from 'graphql';

@Resolver((of: any) => TelegramChannelModel)
export class TelegramChannelResolver {
  constructor(
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Mutation((returns) => TelegramChannelModel)
  @UseGuards(GqlAuthGuard)
  async createTelegramChannels(
    @Args('createTelegramChannelsData') input: CreateTelegramChannelsInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    return this.telegramChannelService.createTelegramChannels({
      ...input,
      account,
    });
  }

  @Query((returns) => TelegramChannelModel)
  @UseGuards(GqlAuthGuard)
  async getTelegramChannelById(
    @Args('id', { type: () => String }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    return this.telegramChannelService.getTelegramChannelById({
      id,
    });
  }

  @Query((returns) => [TelegramChannelModel])
  @UseGuards(GqlAuthGuard)
  async getTelegramChannelsByAccount(
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const { success, error } =
      await this.telegramChannelService.getTelegramChannelsByAccount({
        account,
      });
    if (success) {
      return success.channels;
    }
    if (error) {
      throw new GraphQLError(error.message);
    }
  }

  @ResolveField((returns) => [TelegramChannelModel])
  @UseGuards(GqlAuthGuard)
  async getTelegramChannelsByAppId(
    @Parent() app: TelegramAppModel,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { id } = app;
    return this.telegramChannelService.getTelegramChannelsByAppId({
      appId: id,
    });
  }

  @Mutation((returns) => TelegramChannelModel)
  @UseGuards(GqlAuthGuard)
  async updateTelegramChannelById(
    @Args('updateTelegramChannelByIdData')
    input: UpdateTelegramChannelByIdInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    return this.telegramChannelService.updateTelegramChannelById(input);
  }
}
