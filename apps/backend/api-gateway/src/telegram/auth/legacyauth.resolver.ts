import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { TelegramLegacyAuthService } from './legacyauth.service';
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
} from '@kvads/proto/src/target/telegram/model';
import { logger } from './auth.logger';

@Logger()
@Resolver(() => TelegramAppModel)
export class TelegramLegacyAuthResolver {
  private logger: CommonLogger | ConsoleLogger = logger;
  constructor(
    private readonly telegramLegacyAuthService: TelegramLegacyAuthService,
  ) {}

  @Mutation(() => SendCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async sendCodeByAppId(@Args('id') id: string) {
    return await this.telegramLegacyAuthService.sendCodeByAppId({
      id,
    });
  }

  @Mutation((returns) => VerifyCodeByIdOutput)
  @UseGuards(GqlAuthGuard)
  async verifyCodeByAppId(@Args('id') id: string, @Args('code') code: string) {
    return await this.telegramLegacyAuthService.verifyCodeByAppId({
      id,
      code,
    });
  }
}
