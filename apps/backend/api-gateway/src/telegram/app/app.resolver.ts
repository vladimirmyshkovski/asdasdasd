import {
  Resolver,
  Int,
  Args,
  Query,
  ResolveField,
  Parent,
  Mutation,
} from '@nestjs/graphql';
import { CreateTelegramAppInput, TelegramAppModel } from './models';
import { TelegramAppService } from './app.service';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { UseGuards } from '@nestjs/common';
import { TelegramChannelService } from '../channel';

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
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    return this.telegramAppService.createTelegramApp(input);
  }

  @Query((returns) => [TelegramAppModel])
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
    return this.telegramAppService.getTelegramAppsByAccount({
      account,
    });
  }
}
