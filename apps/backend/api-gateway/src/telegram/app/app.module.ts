import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TelegramAppController } from './app.controller';
import { TELEGRAM_APP_SERVICE_NAME, TELEGRAM_PACKAGE_NAME } from './app.pb';
import { TelegramAppService } from './app.service';
import { TelegramAppResolver } from './app.resolver';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { TelegramChannelModule, TelegramChannelService } from '../channel';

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
    TelegramChannelModule,
  ],
  providers: [
    TelegramAppService,
    TelegramAppResolver,
    JwtService,
    /*
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    */
  ],
  exports: [TelegramAppService, TelegramAppResolver],
  controllers: [TelegramAppController],
})
export class TelegramAppModule {}
