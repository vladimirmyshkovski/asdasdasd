import { Resolver, Query, ResolveField, Parent } from '@nestjs/graphql';
import { TelegramChannelModel } from './models';
import { TelegramChannelService } from './channel.service';
import { GqlAuthGuard } from '../../auth/auth.guard';
import { Auth } from '../../auth/auth.decorators';
import { UseGuards } from '@nestjs/common';
import { TelegramAppModel } from '../app';

@Resolver((of: any) => TelegramChannelModel)
export class TelegramChannelsResolver {
  constructor(
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Query((returns) => [TelegramChannelModel])
  @UseGuards(GqlAuthGuard)
  async getTelegramChannelsByAccount(
    @Auth() auth: { token: string; account: string },
  ) {
    const { account } = auth;
    return this.telegramChannelService.getTelegramChannelsByAccount({
      account,
    });
  }

  @ResolveField((returns) => [TelegramChannelModel])
  @UseGuards(GqlAuthGuard)
  async getTelegramChannelsByAppId(@Parent() app: TelegramAppModel) {
    const { id } = app;
    return this.telegramChannelService.getTelegramChannelsByAppId({ id });
  }
}
