import { Module } from '@nestjs/common';
import { PaymentCurrencyDatabaseProvider } from './provider';
import { PaymentCurrencyService } from './currency.service';
import { PaymentCurrencyController } from './currency.controller';
import { GelModule } from '@kvads/gel-module';
import { gelClient } from './client';
import { ConfigModule } from '@nestjs/config';
import { config } from '../common';

@Module({
  imports: [
    GelModule.register(gelClient),
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
  ],
  controllers: [PaymentCurrencyController],
  providers: [PaymentCurrencyDatabaseProvider, PaymentCurrencyService],
  exports: [PaymentCurrencyService],
})
export class PaymentCurrencyModule {}
