import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentGatewayScheduler } from './gateway.scheduler';
import { PaymentInvoiceModule } from '../invoice';
import { ScheduleModule } from '@nestjs/schedule';
import { PaymentOperationModule } from '../operation';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PaymentInvoiceModule,
    PaymentOperationModule,
  ],
  providers: [ConfigService, PaymentGatewayScheduler],
  controllers: [],
})
export class PaymentGatewayModule {}
