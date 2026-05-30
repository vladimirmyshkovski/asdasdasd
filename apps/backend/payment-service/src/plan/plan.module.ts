import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { GelModule } from '@kvads/gel-module';
import { MinioClientModule } from '@kvads/minio-client-module';
import { gelClient } from './client';
import { PaymentPlanController } from './plan.controller';
import { PaymentPlanService } from './plan.service';
import { PaymentPlanDatabaseProvider } from './provider';

@Module({
  imports: [
    MinioClientModule,
    BullModule.registerQueue({
      name: 'payment:bill',
    }),
    GelModule.register(gelClient),
  ],
  providers: [ConfigService, PaymentPlanService, PaymentPlanDatabaseProvider],
  exports: [PaymentPlanService],
  controllers: [PaymentPlanController],
})
export class PaymentPlanModule {}
