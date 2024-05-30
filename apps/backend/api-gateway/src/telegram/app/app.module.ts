import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TelegramAppController } from './app.controller';
import { TELEGRAM_APP_SERVICE_NAME, TELEGRAM_PACKAGE_NAME } from './app.pb';
import { TelegramAppService } from './app.service';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { TelegramAppsResolver } from './app.resolver';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: TELEGRAM_APP_SERVICE_NAME,
        transport: Transport.GRPC,
        options: {
          package: TELEGRAM_PACKAGE_NAME,
          protoPath: '../../../proto/telegram/app.proto',
          url: 'localhost:4002',
        },
      },
    ]),
  ],
  providers: [
    TelegramAppService,
    TelegramAppsResolver,
    JwtService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
  exports: [TelegramAppService],
  controllers: [TelegramAppController],
})
export class TelegramModule {}
