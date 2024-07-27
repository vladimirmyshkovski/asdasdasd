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
  CreateTelegramChannelsOutput,
  TelegramChannelModel,
  UpdateTelegramChannelByIdInput,
} from './models';
import { TelegramChannelService } from './channel.service';
import { GqlAuthGuard } from '../../auth/guards';
import { GqlUser } from '../../auth';
import { UseGuards } from '@nestjs/common';
import { TelegramAppModel, TelegramAppService } from '../app';
import { GraphQLError } from 'graphql';
import { GetTelegramChannelsCountByAccountOutput } from './models/channel.model';

@Resolver((of: any) => TelegramChannelModel)
export class TelegramChannelResolver {
  constructor(
    private readonly telegramChannelService: TelegramChannelService,
    private readonly telegramAppService: TelegramAppService,
  ) {}

  @Mutation((returns) => CreateTelegramChannelsOutput)
  @UseGuards(GqlAuthGuard)
  async createTelegramChannels(
    @Args('createTelegramChannelsData') input: CreateTelegramChannelsInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<CreateTelegramChannelsOutput> {
    console.log('input in createTelegramChannels', input);
    const { account } = user;
    const { channels } = input;
    // Prepare data from from
    /*
    const channels = input.channels.map((channel) => {
      return {
        ...channel,
        selected: false,
        accessHash: '',
        raw: '',
        channelId: '',
      };
    });
    */
    const { success, error } =
      await this.telegramChannelService.createTelegramChannels({
        channels,
        account,
      });
    console.log('success', success);
    console.log('error', error);
    if (success) {
      return { channels: success?.channelsRespons };
    }
    throw new GraphQLError(`ERROR: ${error}`);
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

  @Query((returns) => TelegramChannelModel)
  @UseGuards(GqlAuthGuard)
  async getTelegramChannelById(
    @Args('id', { type: () => String }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { success, error } =
      await this.telegramChannelService.getTelegramChannelById({
        id,
      });
    if (success) {
      return { ...success };
    }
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

  @Query((returns) => GetTelegramChannelsCountByAccountOutput)
  @UseGuards(GqlAuthGuard)
  async getTelegramChannelsCountByAccount(
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const { success, error } =
      await this.telegramChannelService.getTelegramChannelsCountByAccount({
        account,
      });
    if (success) {
      return { count: success.count };
    }

    if (error) {
      throw new GraphQLError(error.message);
    }
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async app(
    @Parent() channel: TelegramChannelModel,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { id } = channel?.app;

    if (id) {
      const app = await this.telegramAppService.getTelegramAppById({
        id,
      });
      if (app) {
        return app;
      }
    }
    return { id: '', channels: [] };
  }
}
