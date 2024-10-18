import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { TelegramAuthService } from './auth.service';
import { GqlAuthGuard } from '../../auth';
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
  @UseGuards(GqlAuthGuard)
  async sendCodeById(@Args('id') id: string) {
    return await this.telegramAuthService.sendCodeByAppId({
      id,
    });
  }

  @Mutation(() => VerifyCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async verifyCodeById(@Args('id') id: string, @Args('code') code: string) {
    return await this.telegramAuthService.verifyCodeByAppId({
      id,
      code,
    });
  }
}
