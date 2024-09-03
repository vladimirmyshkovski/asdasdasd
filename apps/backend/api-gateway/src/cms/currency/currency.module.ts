import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { AuthModule } from '../../auth';
import { CURRENCY_SERVICE_CLIENT_OPTIONS } from '../../common';
import { CurrencyService } from './currency.service';
import { CurrencyResolver } from './currency.resolver';
import { CurrencyController } from './currency.controller';

@Module({
  imports: [
    AuthModule,
    ClientsModule.register([CURRENCY_SERVICE_CLIENT_OPTIONS]),
  ],
  controllers: [CurrencyController],
  providers: [CurrencyResolver, CurrencyService],
  exports: [CurrencyResolver, CurrencyService],
})
export class CurrencyModule {}
