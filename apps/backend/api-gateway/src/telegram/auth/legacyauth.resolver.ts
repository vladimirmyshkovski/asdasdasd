import { Resolver, Args, Mutation } from '@nestjs/graphql';
import { TelegramLegacyAuthService } from './legacyauth.service';
import { GqlAuthGuard, GqlUser } from '../../auth';
import { ConsoleLogger, Logger, UseGuards } from '@nestjs/common';
import {
  TelegramAppModel,
  SendCodeByIdOutput,
  VerifyCodeByIdOutput,
} from '@kvads/proto/src/target/telegram/model';
import { logger } from './auth.logger';

@Resolver((of: any) => TelegramAppModel)
export class TelegramLegacyAuthResolver {
  private logger: Logger | ConsoleLogger = logger;
  constructor(
    private readonly telegramLegacyAuthService: TelegramLegacyAuthService,
  ) {}

  @Mutation((returns) => SendCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async sendCodeByAppId(
    @Args('id') id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.telegramLegacyAuthService.sendCodeByAppId({
      id,
    });
  }

  @Mutation((returns) => VerifyCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async verifyCodeByAppId(
    @Args('id') id: string,
    @Args('code') code: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.telegramLegacyAuthService.verifyCodeByAppId({
      id,
      code,
    });
  }
}
