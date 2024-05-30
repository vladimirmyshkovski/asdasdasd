import {
  Resolver,
  Int,
  Args,
  Query,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { TelegramAppModel } from './models';
import { TelegramAppService } from './app.service';
import { GqlAuthGuard } from '../../auth/auth.guard';
import { Auth } from '../../auth/auth.decorators';
import { UseGuards } from '@nestjs/common';
import { TelegramChannelService } from '../channel';

@Resolver((of: any) => TelegramAppModel)
export class TelegramAppsResolver {
  constructor(
    private readonly telegramAppService: TelegramAppService,
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  /*
  @Query((returns) => TelegramAppModel)
  @UseGuards(GqlAuthGuard)
  async app(@Args('id', { type: () => Int }) id: number) {
    return this.telegramAppService.getTelegramAppById({
      id,
    });
  }
  */

  @Query((returns) => [TelegramAppModel])
  @UseGuards(GqlAuthGuard)
  async getTelegramAppsByAccount(
    @Auth() auth: { token: string; account: string },
  ) {
    const { account } = auth;
    return this.telegramAppService.getTelegramAppsByAccount({
      account,
    });
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async getTelegramChannelsByAppId(@Parent() app: TelegramAppModel) {
    const { id } = app;
    return this.telegramChannelService.getTelegramChannelsByAppId({ id });
  }
}
