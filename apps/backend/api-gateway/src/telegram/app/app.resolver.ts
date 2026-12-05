import {
  Args,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import {
  Logger as CommonLogger,
  ConsoleLogger,
  UseGuards,
} from '@nestjs/common';
import { GqlAuthGuard, GqlUser } from '@auth';
import { TelegramChannelService } from '../channel';
import {
  AdminedPublicChannelModel,
  CreateTelegramAppInput,
  DeactivateByIdOutput,
  DeleteTelegramAppByIdOutput,
  GetTelegramAppsCountByAccountOutput,
  SendCodeByIdOutput,
  TelegramAppModel,
  VerifyCodeByIdOutput,
} from './models';
import { TelegramAppService } from './app.service';
import { logger } from './app.logger';
import { TelegramChannelModel } from '../channel/models';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
@Resolver(() => TelegramAppModel)
export class TelegramAppResolver {
  private logger: CommonLogger | ConsoleLogger = logger;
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
    const { account: organizationId } = user;
    const success = await this.telegramAppService.createTelegramApp({
      ...input,
      organizationId,
    });
    this.logger.log('successss', success);
    return { ...success };
  }

  @Mutation(() => SendCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async sendCodeById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account: organizationId } = user;
    return await this.telegramAppService.sendCodeById({
      id,
      organizationId,
    });
  }

  @Mutation(() => DeleteTelegramAppByIdOutput)
  @UseGuards(GqlAuthGuard)
  async deleteTelegramAppById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account: organizationId } = user;
    return await this.telegramAppService.deleteTelegramAppById({
      id,
      organizationId,
    });
  }

  @Mutation(() => VerifyCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async verifyCodeById(
    @Args('id', { type: () => ID }) id: string,
    @Args('code', { type: () => String }) code: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account: organizationId } = user;
    return await this.telegramAppService.verifyCodeById({
      id,
      code,
      organizationId,
    });
  }

  @Mutation(() => DeactivateByIdOutput)
  @UseGuards(GqlAuthGuard)
  async deactivateById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.telegramAppService.deactivateById({
      id,
      organizationId: user.account,
    });
  }

  /*
  @Mutation(() => UpdatePostByIdOutput)
  @UseGuards(GqlAuthGuard)
  async updatePostByIdt(
    @Args('updatePostByIdData') input: UpdatePostByIdInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<UpdatePostByIdOutput> {
    return await this.telegramAppService.updatePostById(input);
  }
  */

  @Query(() => TelegramAppModel)
  @UseGuards(GqlAuthGuard)
  async getTelegramAppById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account: organizationId } = user;
    return this.telegramAppService.getTelegramAppById({
      id,
      organizationId,
    });
  }

  @Query(() => [TelegramAppModel])
  @UseGuards(GqlAuthGuard)
  async getTelegramAppsByAccount(
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account: organizationId } = user;
    const response = await this.telegramAppService.getTelegramAppsByAccount({
      organizationId,
    });
    return response.apps || [];
  }

  @Query(() => GetTelegramAppsCountByAccountOutput)
  @UseGuards(GqlAuthGuard)
  async getTelegramAppsCountByAccount(
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account: organizationId } = user;
    try {
      const response =
        await this.telegramAppService.getTelegramAppsCountByAccount({
          organizationId,
        });
      const count = response.count || 0;
      return { count };
    } catch {
      return { count: 0 };
    }
  }

  @Query(() => [AdminedPublicChannelModel])
  @UseGuards(GqlAuthGuard)
  async getAdminedPublicChannelsById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ): Promise<AdminedPublicChannelModel[]> {
    const { channels } =
      await this.telegramAppService.getAdminedPublicChannelsById({
        id,
        organizationId: user.account,
      });
    return channels;
  }

  @ResolveField(() => [AdminedPublicChannelModel])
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
          organizationId: user.account,
        });
      return channels;
    }
    return [];
  }

  @ResolveField(() => [TelegramChannelModel])
  @UseGuards(GqlAuthGuard)
  async channels(
    @Parent() app: TelegramAppModel,
    @GqlUser() user: { token: string; account: string },
  ) {
    const appId = app.id;
    const { success } =
      await this.telegramChannelService.getTelegramChannelsByAppId({
        appId,
        organizationId: user.account,
      });
    if (success) {
      return success?.channels;
    }
    return [];
  }
}
