import { Resolver, Args, Mutation } from '@nestjs/graphql';
import { TelegramAppModel } from './models';
import { TelegramAuthService } from './auth.service';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { ConsoleLogger, Logger, UseGuards } from '@nestjs/common';
import {
  SendCodeByAppIdOutput,
  VerifyCodeByAppIdOutput,
} from './models/app.model';
import { logger } from './auth.logger';

@Resolver((of: any) => TelegramAppModel)
export class TelegramAuthResolver {
  private logger: Logger | ConsoleLogger = logger;
  constructor(private readonly telegramAuthService: TelegramAuthService) {}

  @Mutation((returns) => SendCodeByAppIdOutput)
  @UseGuards(GqlAuthGuard)
  async sendCodeByAppId(
    @Args('id') id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.telegramAuthService.sendCodeByAppId({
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
    return await this.telegramAuthService.verifyCodeByAppId({
      id,
      code,
    });
  }
}
