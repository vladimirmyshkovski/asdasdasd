import { Module } from '@nestjs/common';
import { GelModule } from '@kvads/gel-module';
import { ConfigModule } from '@nestjs/config';
import { PaymentAmountDatabaseProvider } from './provider';
import { PaymentAmountService } from './amount.service';
import { PaymentAmountController } from './amount.controller';
import { gelClient } from './client';
import { config } from '../common';

@Module({
  imports: [
    GelModule.register(gelClient),
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
  ],
  controllers: [PaymentAmountController],
  providers: [PaymentAmountDatabaseProvider, PaymentAmountService],
  exports: [PaymentAmountService],
})
export class PaymentAmountModule {}
