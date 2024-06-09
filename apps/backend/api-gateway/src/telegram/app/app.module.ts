import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TelegramAppController } from './app.controller';
import { TELEGRAM_APP_SERVICE_NAME, TELEGRAM_PACKAGE_NAME } from './app.pb';
import { TelegramAppService } from './app.service';
import { TelegramAppResolver } from './app.resolver';
import { TelegramChannelModule } from '../channel';
import { AuthModule } from '../../auth';

@Module({
  imports: [
    AuthModule,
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
  providers: [TelegramAppService, JwtService, TelegramAppResolver],
  exports: [TelegramAppService, TelegramAppResolver],
  controllers: [TelegramAppController],
})
export class TelegramAppModule {}
