import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TELEGRAM_APP_SERVICE_NAME, TELEGRAM_PACKAGE_NAME } from './app.pb';
import { TelegramController } from './telegram.controller';
import { TelegramService } from './telegram.service';
import { TelegramGrcpServiseProvider } from './providers/grcp.provider';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: TELEGRAM_APP_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_PACKAGE_NAME,
          protoPath: '../../../proto/telegram/app.proto',
          url: 'localhost:4003',
        },
      },
    ]),
  ],
  controllers: [TelegramController],
  providers: [TelegramService, TelegramGrcpServiseProvider],
  exports: [TelegramService],
})
export class TelegramModule {}
