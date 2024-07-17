import { Resolver, Args, Mutation } from '@nestjs/graphql';
import { TelegramAppModel } from './models';
import { TelegramLegacyAuthService } from './legacyauth.service';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { ConsoleLogger, Logger, UseGuards } from '@nestjs/common';
import {
  SendCodeByAppIdOutput,
  VerifyCodeByAppIdOutput,
} from './models/app.model';
import { logger } from './auth.logger';

@Resolver((of: any) => TelegramAppModel)
export class TelegramLegacyAuthResolver {
  private logger: Logger | ConsoleLogger = logger;
  constructor(
    private readonly telegramLegacyAuthService: TelegramLegacyAuthService,
  ) {}

  @Mutation((returns) => SendCodeByAppIdOutput)
  @UseGuards(GqlAuthGuard)
  async sendCodeByAppId(
    @Args('id') id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.telegramLegacyAuthService.sendCodeByAppId({
      id,
    });
  }

  @Mutation((returns) => VerifyCodeByAppIdOutput)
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
