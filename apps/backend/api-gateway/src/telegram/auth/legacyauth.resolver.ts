import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { TelegramLegacyAuthService } from './legacyauth.service';
import {
  GqlAuthGuard,
  GqlUser,
  PermissionGuard,
  RequirePermission,
} from '@auth';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import {
  Logger as CommonLogger,
  ConsoleLogger,
  UseGuards,
} from '@nestjs/common';
import {
  SendCodeByIdOutput,
  TelegramAppModel,
  VerifyCodeByIdOutput,
} from '../../telegram/app/models';
import { logger } from './auth.logger';

@Logger()
@Resolver(() => TelegramAppModel)
export class TelegramLegacyAuthResolver {
  private logger: CommonLogger | ConsoleLogger = logger;
  constructor(
    private readonly telegramLegacyAuthService: TelegramLegacyAuthService,
  ) {}

  @Mutation(() => SendCodeByIdOutput)
  @RequirePermission('TelegramAppUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async sendCodeByAppId(
    @Args('id') id: string,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account: organizationId } = user;
    return await this.telegramLegacyAuthService.sendCodeByAppId({
      id,
      organizationId,
    });
  }

  @Mutation((_returns) => VerifyCodeByIdOutput)
  @RequirePermission('TelegramAppUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async verifyCodeByAppId(
    @Args('id') id: string,
    @Args('code') code: string,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account: organizationId } = user;
    return await this.telegramLegacyAuthService.verifyCodeByAppId({
      id,
      code,
      organizationId,
    });
  }
}
