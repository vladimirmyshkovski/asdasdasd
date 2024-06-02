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
import { GqlAuthGuard } from '../../auth/auth.guard';
import { Auth } from '../../auth/auth.decorators';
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
    @Auth() auth: { token: string; account: string },
  ) {
    const { account } = auth;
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
    @Auth() auth: { token: string; account: string },
  ) {
    const { account } = auth;
    return this.telegramAppService.getTelegramAppsByAccount({
      account,
    });
  }
}
