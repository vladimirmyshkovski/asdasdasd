import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

import { getLogger } from '@kvads/common-module';
import { GqlAuthGuard } from '@auth/guards';
import { assertPermission } from '@auth/guards/assert-permission.helper';
import { GqlUser } from '@auth/decorators';
import { OrganizationService } from '@auth/organization/organization.service';
import { TelegramBotService } from './bot.service';
import {
  CreateTelegramBotInput,
  TelegramBotModel,
  UpdateTelegramBotInput,
} from './models';

/**
 * Bots are scoped by explicit `organizationId` (the session organization in
 * the UI, `?org=` picks another), and every call checks the matching
 * `TelegramBot*` permission in that organization. The token is write-only:
 * it never appears in a GraphQL response.
 */
@Resolver(() => TelegramBotModel)
export class TelegramBotResolver {
  private readonly logger = getLogger('TelegramBotResolver');

  constructor(
    private readonly telegramBotService: TelegramBotService,
    private readonly organizationService: OrganizationService,
  ) {}

  @Mutation(() => TelegramBotModel)
  @UseGuards(GqlAuthGuard)
  async createTelegramBot(
    @Args('createTelegramBotData') input: CreateTelegramBotInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<TelegramBotModel> {
    try {
      await assertPermission(
        this.organizationService,
        user.account,
        input.organizationId,
        'TelegramBotCreate',
      );
      const name = input.name.trim();
      const tokenValue = input.token.trim();
      if (!name || !tokenValue) {
        throw new GraphQLError('Name and token are required');
      }
      const { success } = await this.telegramBotService.createTelegramBot({
        organizationId: input.organizationId,
        name,
        token: tokenValue,
      });
      return {
        id: success?.id ?? '',
        name,
        organizationId: input.organizationId,
      };
    } catch (error) {
      this.logger.error('Error in createTelegramBot', error);
      throw error instanceof GraphQLError
        ? error
        : new GraphQLError('Failed to create Telegram bot');
    }
  }

  @Query(() => [TelegramBotModel])
  @UseGuards(GqlAuthGuard)
  async getTelegramBotsByAccount(
    @Args('organizationId', { type: () => ID }) organizationId: string,
    @GqlUser() user: { token: string; account: string },
  ): Promise<TelegramBotModel[]> {
    try {
      await assertPermission(
        this.organizationService,
        user.account,
        organizationId,
        'TelegramBotRead',
      );
      const { success } =
        await this.telegramBotService.getTelegramBotsByAccount({
          organizationId,
        });
      return (success?.bots ?? []).map((bot) => ({
        id: bot.id,
        name: bot.name,
        organizationId: bot.organizationId || organizationId,
      }));
    } catch (error) {
      this.logger.error('Error in getTelegramBotsByAccount', error);
      throw new GraphQLError('Failed to get Telegram bots');
    }
  }

  @Query(() => TelegramBotModel)
  @UseGuards(GqlAuthGuard)
  async getTelegramBotById(
    @Args('id', { type: () => ID }) id: string,
    @Args('organizationId', { type: () => ID }) organizationId: string,
    @GqlUser() user: { token: string; account: string },
  ): Promise<TelegramBotModel> {
    try {
      await assertPermission(
        this.organizationService,
        user.account,
        organizationId,
        'TelegramBotRead',
      );
      const { success } = await this.telegramBotService.getTelegramBotById({
        id,
        organizationId,
      });
      return {
        id: success?.id ?? '',
        name: success?.name ?? '',
        organizationId: success?.organizationId ?? organizationId,
      };
    } catch (error) {
      this.logger.error('Error in getTelegramBotById', error);
      throw new GraphQLError('Telegram bot not found');
    }
  }

  @Mutation(() => TelegramBotModel)
  @UseGuards(GqlAuthGuard)
  async updateTelegramBot(
    @Args('updateTelegramBotData') input: UpdateTelegramBotInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<TelegramBotModel> {
    try {
      await assertPermission(
        this.organizationService,
        user.account,
        input.organizationId,
        'TelegramBotUpdate',
      );
      await this.telegramBotService.updateTelegramBot({
        id: input.id,
        organizationId: input.organizationId,
        name: input.name?.trim() ?? '',
        token: input.token?.trim() ?? '',
      });
      const { success } = await this.telegramBotService.getTelegramBotById({
        id: input.id,
        organizationId: input.organizationId,
      });
      return {
        id: success?.id ?? input.id,
        name: success?.name ?? '',
        organizationId: success?.organizationId ?? input.organizationId,
      };
    } catch (error) {
      this.logger.error('Error in updateTelegramBot', error);
      throw error instanceof GraphQLError
        ? error
        : new GraphQLError('Failed to update Telegram bot');
    }
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async deleteTelegramBot(
    @Args('id', { type: () => ID }) id: string,
    @Args('organizationId', { type: () => ID }) organizationId: string,
    @GqlUser() user: { token: string; account: string },
  ): Promise<boolean> {
    try {
      await assertPermission(
        this.organizationService,
        user.account,
        organizationId,
        'TelegramBotDelete',
      );
      await this.telegramBotService.deleteTelegramBot({
        id,
        organizationId,
      });
      return true;
    } catch (error) {
      this.logger.error('Error in deleteTelegramBot', error);
      throw new GraphQLError('Failed to delete Telegram bot');
    }
  }
}
