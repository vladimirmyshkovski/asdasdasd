import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { TelegramBotService } from './bot.service';
import { TelegramBotResolver } from './bot.resolver';
import { AuthModule } from '@auth';
import { OrganizationModule } from '@auth/organization/organization.module';
import { TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS } from '../..//common';
import { ORGANIZATION_SERVICE_CLIENT_OPTIONS } from '../../common/options/client.options';

@Module({
  imports: [
    AuthModule,
    OrganizationModule,
    ClientsModule.register([
      TELEGRAM_BOT_SERVICE_CLIENT_OPTIONS,
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  providers: [TelegramBotService, TelegramBotResolver],
  exports: [TelegramBotService, TelegramBotResolver],
})
export class TelegramBotModule {}
