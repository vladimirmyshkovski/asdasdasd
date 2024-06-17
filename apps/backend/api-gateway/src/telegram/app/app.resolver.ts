import {
  Resolver,
  Args,
  Query,
  Mutation,
  Parent,
  ResolveField,
} from '@nestjs/graphql';
import { CreateTelegramAppInput, TelegramAppModel } from './models';
import { TelegramAppService } from './app.service';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { UseGuards } from '@nestjs/common';
import { TelegramChannelModel, TelegramChannelService } from '../channel';

@Resolver((of: any) => TelegramAppModel)
export class TelegramAppResolver {
  constructor(
    private readonly telegramAppService: TelegramAppService,
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Mutation((returns) => TelegramAppModel)
  @UseGuards(GqlAuthGuard)
  async createTelegramApp(
    @Args('createTelegramAppData') input: CreateTelegramAppInput,
    @GqlUser() user: { account: string },
  ) {
    const { account } = user;
    const success = await this.telegramAppService.createTelegramApp({
      ...input,
      apiId: Number(input.apiId),
      account,
    });
    console.log('successss', success);
    return { id: '' };
  }

  @Query((returns) => TelegramAppModel)
  @UseGuards(GqlAuthGuard)
  async getTelegramAppById(@Args('id', { type: () => String }) id: string) {
    return this.telegramAppService.getTelegramAppById({
      id,
    });
  }

  @Query((returns) => [TelegramAppModel])
  @UseGuards(GqlAuthGuard)
  async getTelegramAppsByAccount(
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const { apps } = await this.telegramAppService.getTelegramAppsByAccount({
      account,
    });
    console.log('apps in getTelegramAppsByAccount', apps);
    return apps;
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
}
