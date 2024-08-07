import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { MinioClientModule } from '@kvads/minio-client-module';
import { edgedbClient } from './client';
import { PaymentPlanController } from './plan.controller';
import { PaymentPlanService } from './plan.service';
import { PaymentPlanDatabaseProvider } from './provider';

@Module({
  imports: [
    MinioClientModule,
    BullModule.registerQueue({
      name: 'payment:bill',
    }),
    EdgeDBModule.register(edgedbClient),
  ],
  providers: [ConfigService, PaymentPlanService, PaymentPlanDatabaseProvider],
  exports: [PaymentPlanService],
  controllers: [PaymentPlanController],
})
export class PaymentPlanModule {}
