import { Resolver, Args, Mutation } from '@nestjs/graphql';
import { TelegramAuthService } from './auth.service';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { ConsoleLogger, Logger, UseGuards } from '@nestjs/common';
import {
  TelegramAppModel,
  SendCodeByIdOutput,
  VerifyCodeByIdOutput,
} from '../../telegram/app/models';
import { logger } from './auth.logger';

@Resolver((of: any) => TelegramAppModel)
export class TelegramAuthResolver {
  private logger: Logger | ConsoleLogger = logger;
  constructor(private readonly telegramAuthService: TelegramAuthService) {}

  @Mutation((returns) => SendCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async sendCodeById(
    @Args('id') id: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.telegramAuthService.sendCodeByAppId({
      id,
    });
  }

  @Mutation((returns) => VerifyCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async verifyCodeById(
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
