import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { TelegramAuthService } from './auth.service';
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
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
@Resolver(() => TelegramAppModel)
export class TelegramAuthResolver {
  private logger: CommonLogger | ConsoleLogger = logger;
  constructor(private readonly telegramAuthService: TelegramAuthService) {}

  @Mutation(() => SendCodeByIdOutput)
  @RequirePermission('TelegramAppUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async sendCodeById(@Args('id') id: string, @GqlUser() user: JwtUserPayload) {
    const { account: organizationId } = user;
    return await this.telegramAuthService.sendCodeByAppId({
      id,
      organizationId,
    });
  }

  @Mutation(() => VerifyCodeByIdOutput)
  @RequirePermission('TelegramAppUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async verifyCodeById(
    @Args('id') id: string,
    @Args('code') code: string,
    @GqlUser() user: JwtUserPayload,
  ) {
    const { account: organizationId } = user;
    return await this.telegramAuthService.verifyCodeByAppId({
      id,
      code,
      organizationId,
    });
  }
}
