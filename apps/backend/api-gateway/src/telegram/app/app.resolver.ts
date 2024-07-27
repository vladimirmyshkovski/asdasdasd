import {
  Resolver,
  Args,
  Query,
  Mutation,
  Parent,
  ResolveField,
} from '@nestjs/graphql';
import { ConsoleLogger, Logger, UseGuards } from '@nestjs/common';
import { GqlUser, GqlAuthGuard } from '../../auth';
import { TelegramChannelModel, TelegramChannelService } from '../channel';
import {
  CreateTelegramAppInput,
  TelegramAppModel,
  AdminedPublicChannelModel,
  SendCodeByIdOutput,
  VerifyCodeByIdOutput,
  DeactivateByIdOutput,
  GetTelegramAppsCountByAccountOutput,
} from './models/app.model';
import { TelegramAppService } from './app.service';
import { logger } from './app.logger';

@Resolver((of: any) => TelegramAppModel)
export class TelegramAppResolver {
  private logger: Logger | ConsoleLogger = logger;
  constructor(
    private readonly telegramAppService: TelegramAppService,
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Mutation(() => TelegramAppModel)
  @UseGuards(GqlAuthGuard)
  async createTelegramApp(
    @Args('createTelegramAppData') input: CreateTelegramAppInput,
    @GqlUser() user: { account: string },
  ) {
    this.logger.log('input', input);
    this.logger.log('user', user);
    const { account } = user;
    const success = await this.telegramAppService.createTelegramApp({
      ...input,
      account,
    });
    this.logger.log('successss', success);
    return { ...success };
  }

  @Mutation((returns) => SendCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async sendCodeById(
    @Args('id', { type: () => String }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.telegramAppService.sendCodeById({
      id,
    });
  }

  @Mutation((returns) => VerifyCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async verifyCodeById(
    @Args('id', { type: () => String }) id: string,
    @Args('code', { type: () => String }) code: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.telegramAppService.verifyCodeById({
      id,
      code,
    });
  }

  @Mutation((returns) => DeactivateByIdOutput)
  @UseGuards(GqlAuthGuard)
  async deactivateById(
    @Args('id', { type: () => String }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    const response = await this.telegramAppService.deactivateById({
      id,
    });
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
    const response = await this.telegramAppService.getTelegramAppsByAccount({
      account,
    });
    return response.apps || [];
  }

  @Query((returns) => GetTelegramAppsCountByAccountOutput)
  @UseGuards(GqlAuthGuard)
  async getTelegramAppsCountByAccount(
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const response =
      await this.telegramAppService.getTelegramAppsCountByAccount({
        account,
      });
    return { count: response.count || 0 };
  }

  @Query((returns) => [AdminedPublicChannelModel])
  @UseGuards(GqlAuthGuard)
  async getAdminedPublicChannelsById(
    @Args('id', { type: () => String }) id: string,
    @GqlUser() user: { token: string; account: string },
  ): Promise<AdminedPublicChannelModel[]> {
    const { channels } =
      await this.telegramAppService.getAdminedPublicChannelsById({
        id,
      });
    return channels;
  }

  @ResolveField((returns) => [AdminedPublicChannelModel])
  @UseGuards(GqlAuthGuard)
  async adminedPublicChannels(
    @Parent() app: TelegramAppModel,
    @GqlUser() user: { token: string; account: string },
  ): Promise<AdminedPublicChannelModel[]> {
    const { id } = app;
    if (app.active) {
      const { channels } =
        await this.telegramAppService.getAdminedPublicChannelsById({
          id,
        });
      return channels;
    }
    return [];
  }

  @ResolveField((returns) => [TelegramChannelModel])
  @UseGuards(GqlAuthGuard)
  async channels(
    @Parent() app: TelegramAppModel,
    @GqlUser() user: { token: string; account: string },
  ) {
    const appId = app.id;
    const { success, error } =
      await this.telegramChannelService.getTelegramChannelsByAppId({
        appId,
      });
    if (success) {
      return success?.channels;
    }
    return [];
  }
}
