import { Module } from '@nestjs/common';
import { PaymentCurrencyDatabaseProvider } from './provider';
import { PaymentCurrencyService } from './currency.service';
import { PaymentCurrencyController } from './currency.controller';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { edgedbClient } from './client';
import { ConfigModule } from '@nestjs/config';
import { config } from '../common';

@Module({
  imports: [
    EdgeDBModule.register(edgedbClient),
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
  ],
  controllers: [PaymentCurrencyController],
  providers: [PaymentCurrencyDatabaseProvider, PaymentCurrencyService],
  exports: [PaymentCurrencyService],
})
export class PaymentCurrencyModule {}
