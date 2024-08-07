import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { PaymentBillModule } from './bill';
import { config } from './common';
import { PaymentPlanModule } from './plan';

@Module({
  providers: [],
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),
    PaymentBillModule,
    PaymentPlanModule,
  ],
  exports: [],
})
export class AppModule {}
