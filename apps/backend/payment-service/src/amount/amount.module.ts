import { Module } from '@nestjs/common';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { ConfigModule } from '@nestjs/config';
import { PaymentAmountDatabaseProvider } from './provider';
import { PaymentAmountService } from './amount.service';
import { PaymentAmountController } from './amount.controller';
import { edgedbClient } from './client';
import { config } from '../common';

@Module({
  imports: [
    EdgeDBModule.register(edgedbClient),
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
  ],
  controllers: [PaymentAmountController],
  providers: [PaymentAmountDatabaseProvider, PaymentAmountService],
  exports: [PaymentAmountService],
})
export class PaymentAmountModule {}
