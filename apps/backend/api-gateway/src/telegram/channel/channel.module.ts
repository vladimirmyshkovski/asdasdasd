import { Module, forwardRef } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { TelegramChannelService } from './channel.service';
import { TelegramChannelController } from './channel.controller';
import { TelegramChannelResolver } from './channel.resolver';
import { AuthModule } from '../../auth';
import { TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS } from '@kvads/common-module';
import { TelegramAppModule } from '../app';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([TELEGRAM_CHANNEL_SERVICE_CLIENT_OPTIONS]),
    forwardRef(() => TelegramAppModule),
  ],
  controllers: [TelegramChannelController],
  providers: [TelegramChannelService, TelegramChannelResolver],
  exports: [TelegramChannelService, TelegramChannelResolver],
})
export class TelegramChannelModule {}
