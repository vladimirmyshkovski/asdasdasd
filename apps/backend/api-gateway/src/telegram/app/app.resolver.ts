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
import {
  GqlAuthGuard,
  GqlUser,
  PermissionGuard,
  RequirePermission,
} from '@auth';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { TelegramChannelService } from '../channel';
import {
  AdminedPublicChannelModel,
  CreateTelegramAppInput,
  DeactivateByIdOutput,
  DeleteTelegramAppByIdOutput,
  GetTelegramAppsCountByAccountOutput,
  SendCodeByIdOutput,
  TelegramAppModel,
  UpdateTelegramAppInput,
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
  @RequirePermission('TelegramAppCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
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

  @Mutation(() => TelegramAppModel)
  @RequirePermission('TelegramAppUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async updateTelegramApp(
    @Args('updateTelegramAppData') input: UpdateTelegramAppInput,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account: organizationId } = user;
    const success = await this.telegramAppService.updateTelegramApp({
      id: input.id,
      organizationId,
      phone: input.phone,
      apiId: input.apiId,
      apiHash: input.apiHash,
      password: input.password,
    });
    return { ...success, organizationId };
  }

  @Mutation(() => SendCodeByIdOutput)
  @RequirePermission('TelegramAppUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async sendCodeById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account: organizationId } = user;
    return await this.telegramAppService.sendCodeById({
      id,
      organizationId,
    });
  }

  @Mutation(() => DeleteTelegramAppByIdOutput)
  @RequirePermission('TelegramAppDelete')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async deleteTelegramAppById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account: organizationId } = user;
    return await this.telegramAppService.deleteTelegramAppById({
      id,
      organizationId,
    });
  }

  @Mutation(() => VerifyCodeByIdOutput)
  @RequirePermission('TelegramAppUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async verifyCodeById(
    @Args('id', { type: () => ID }) id: string,
    @Args('code', { type: () => String }) code: string,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account: organizationId } = user;
    return await this.telegramAppService.verifyCodeById({
      id,
      code,
      organizationId,
    });
  }

  @Mutation(() => DeactivateByIdOutput)
  @RequirePermission('TelegramAppUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async deactivateById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: JwtUserPayload,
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
    @GqlUser() user: JwtUserPayload,
  ): Promise<UpdatePostByIdOutput> {
    return await this.telegramAppService.updatePostById(input);
  }
  */

  @Query(() => TelegramAppModel)
  @RequirePermission('TelegramAppRead')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getTelegramAppById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account: organizationId } = user;
    return this.telegramAppService.getTelegramAppById({
      id,
      organizationId,
    });
  }

  @Query(() => [TelegramAppModel])
  @RequirePermission('TelegramAppRead')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getTelegramAppsByAccount(@GqlUser() user: JwtUserPayload) {
    const { account: organizationId } = user;
    const response = await this.telegramAppService.getTelegramAppsByAccount({
      organizationId,
    });
    return response.apps || [];
  }

  @Query(() => GetTelegramAppsCountByAccountOutput)
  @RequirePermission('TelegramAppRead')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getTelegramAppsCountByAccount(@GqlUser() user: JwtUserPayload) {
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
  @RequirePermission('TelegramAppRead')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getAdminedPublicChannelsById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: JwtUserPayload,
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
    @GqlUser() user: JwtUserPayload,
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
    @GqlUser() user: JwtUserPayload,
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
