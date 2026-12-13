import {
  Args,
  ID,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import {
  CreateTelegramChannelByIdOutput,
  CreateTelegramChannelsInput,
  CreateTelegramChannelsOutput,
  GetTelegramChannelsCountByAccountOutput,
  MessagesHistoryModel,
  SetAdminedPublicChannelsInput,
  TelegramChannelModel,
  UpdateTelegramChannelByIdInput,
} from './models';
import { TelegramChannelService } from './channel.service';
import {
  GqlAuthGuard,
  GqlUser,
  PermissionGuard,
  RequirePermission,
} from '@auth';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { UseGuards } from '@nestjs/common';
import { TelegramAppService } from '../app';
import { GraphQLError } from 'graphql';
import { TelegramAppModel } from '../app/models';
import { TelegramAppServiceErrorCode } from '@proto/telegram/app.pb';
import { logger } from './channel.logger';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import {
  TelegramServiceError,
  getTelegramServiceError,
} from '../telegram-error.helper';

/**
 * GraphQL surface of the unified telegram error mapping: the same code →
 * status table as REST, surfaced as a `GraphQLError` message.
 */
function toGraphQLError(error: TelegramServiceError | undefined): GraphQLError {
  const exception = getTelegramServiceError(error, 'channel');
  const response = exception.getResponse();
  const message =
    typeof response === 'string'
      ? response
      : ((response as { message?: string | string[] }).message ?? '');
  return new GraphQLError(
    Array.isArray(message) ? message.join(', ') : message,
  );
}

@Logger()
@Resolver(() => TelegramChannelModel)
export class TelegramChannelResolver {
  private readonly logger = logger;

  constructor(
    private readonly telegramChannelService: TelegramChannelService,
    private readonly telegramAppService: TelegramAppService,
  ) {}

  @Mutation(() => CreateTelegramChannelsOutput)
  @RequirePermission('TelegramChannelCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async createTelegramChannels(
    @Args('createTelegramChannelsData') input: CreateTelegramChannelsInput,
    @GqlUser() user: JwtUserPayload,
  ): Promise<CreateTelegramChannelsOutput> {
    const { channels: channelInputs } = input;
    const resultChannels: CreateTelegramChannelByIdOutput[] = [];

    for (const channelInput of channelInputs) {
      const { success, error } =
        await this.telegramChannelService.createTelegramChannel(
          {
            appId: channelInput.appId,
            username: channelInput.username,
            title: channelInput.title ?? '',
            about: channelInput.about ?? '',
          },
          user.account,
        );
      if (success) {
        resultChannels.push({
          id: success.id,
          username: channelInput.username,
        });
      } else {
        this.logger.error(
          `createTelegramChannels failed for appId=${channelInput.appId} username=${channelInput.username}: ${error?.message}`,
        );
        throw toGraphQLError(error);
      }
    }

    return { channels: resultChannels };
  }

  @Mutation(() => CreateTelegramChannelsOutput)
  @RequirePermission('TelegramChannelCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async setAdminedPublicChannels(
    @Args('setAdminedPublicChannelsData')
    input: SetAdminedPublicChannelsInput,
    @GqlUser() user: JwtUserPayload,
  ): Promise<CreateTelegramChannelsOutput> {
    const { success } =
      await this.telegramChannelService.setAdminedPublicChannels({
        organizationId: user.account,
        channels: input.channels.map((channel) => ({
          ...channel,
          selected: false,
        })),
      });
    return { channels: success?.channels ?? [] };
  }

  @Mutation(() => TelegramChannelModel)
  @RequirePermission('TelegramChannelUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async updateTelegramChannelById(
    @Args('updateTelegramChannelByIdData')
    input: UpdateTelegramChannelByIdInput,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account: organizationId } = user;
    return this.telegramChannelService.updateTelegramChannelById({
      ...input,
      organizationId,
    });
  }

  @Mutation(() => TelegramChannelModel)
  @RequirePermission('TelegramChannelDelete')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async deleteTelegramChannelById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account: organizationId } = user;
    return this.telegramChannelService.deleteTelegramChannelById({
      id,
      organizationId,
    });
  }

  @Query(() => TelegramChannelModel)
  @RequirePermission('TelegramChannelRead')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getTelegramChannelById(
    @GqlUser() user: JwtUserPayload,
    @Args('id', { type: () => ID }) id: string,
  ) {
    const { account: organizationId } = user;
    const { success } =
      await this.telegramChannelService.getTelegramChannelById({
        id,
        organizationId,
      });
    if (success) {
      return { ...success };
    }
  }

  @Query(() => [TelegramChannelModel])
  @RequirePermission('TelegramChannelRead')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getTelegramChannelsByAccount(@GqlUser() user: JwtUserPayload) {
    const { account: organizationId } = user;
    const { success, error } =
      await this.telegramChannelService.getTelegramChannelsByAccount({
        organizationId,
      });
    if (success) {
      return success.channels || [];
    }

    if (error) {
      throw toGraphQLError(error);
    }
  }

  @Query(() => GetTelegramChannelsCountByAccountOutput)
  @RequirePermission('TelegramChannelRead')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getTelegramChannelsCountByAccount(
    @GqlUser() user: JwtUserPayload,
  ): Promise<GetTelegramChannelsCountByAccountOutput> {
    const { account: organizationId } = user;
    const { success, error } =
      await this.telegramChannelService.getTelegramChannelsCountByAccount({
        organizationId,
      });
    if (success) {
      return { count: success.count };
    }

    throw toGraphQLError(error);
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async history(
    @GqlUser() user: JwtUserPayload,
    @Parent() channel: TelegramChannelModel,
    @Args('offset', { type: () => Int, nullable: true })
    offset?: number | undefined,
    @Args('limit', { type: () => Int, nullable: true })
    limit?: number | undefined,
  ): Promise<MessagesHistoryModel[]> {
    const { id } = channel;
    const { messages } =
      await this.telegramChannelService.getMessageHistoryOfChannelByChannelId({
        channelId: id,
        organizationId: user.account,
        offset: offset || 0,
        limit: limit || 10,
      });
    return messages;
  }
  /*
  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async info(
    @Parent() channel: TelegramChannelModel,
    @GqlUser() user: JwtUserPayload,
  ): Promise<TelegramChannelInfoModel> {
    const { id, app } = channel;
    return await this.telegramAppService.getChannelInfo({
      channelId: id,
    });
  }
  */

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async app(
    @Parent() channel: TelegramChannelModel,
    @GqlUser() user: JwtUserPayload,
  ): Promise<TelegramAppModel> {
    const { id } = channel?.app;
    const { account: organizationId } = user;

    if (id) {
      const app = await this.telegramAppService.getTelegramAppById({
        id,
        organizationId,
      });
      if (app) {
        return {
          ...app,
          password: '',
          phoneCodeHash: '',
          sessionString: '',
          channels: [],
          adminedPublicChannels: [],
          createdAt: new Date(),
          updatedAt: new Date(),
          isDeleted: true,
        };
      }
    }
    throw toGraphQLError({
      code: TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
      message: 'Telegram app not found',
    });
  }

  /*
  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async plans(@Parent() channel: TelegramChannelModel): Promise<object[]> {
    const channelId = channel.id;

    if (channelId) {
      const response = await this.telegramChannelService.getPlansByChannelId({
        channelId,
      });
      return response?.plans || [];
    }
    return [];
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async publications(
    @Parent() channel: TelegramChannelModel,
    @GqlUser() user: JwtUserPayload,
  ): Promise<PublicationModel[]> {
    const channelId = channel.id;

    if (channelId) {
      const { success } =
        await this.publicationService.getPublicationsByChannelId({
          channelId,
        });
      return success?.publications || [];
    }
    return [];
  }
  */
}
