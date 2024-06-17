import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TelegramChannelService } from './channel.service';
import {
  TELEGRAM_CHANNEL_SERVICE_NAME,
  TELEGRAM_PACKAGE_NAME,
} from './channel.pb';
import { TelegramChannelController } from './channel.controller';
import { TelegramChannelResolver } from './channel.resolver';
import { AuthModule } from '../../auth';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([
      {
        name: TELEGRAM_CHANNEL_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_PACKAGE_NAME,
          protoPath: '../../../proto/telegram/channel.proto',
          url: 'localhost:4003',
        },
      },
    ]),
  ],
  controllers: [TelegramChannelController],
  providers: [TelegramChannelService, TelegramChannelResolver],
  exports: [TelegramChannelService, TelegramChannelResolver],
})
export class TelegramChannelModule {}
