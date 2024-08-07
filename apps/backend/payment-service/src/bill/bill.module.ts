import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { edgedbClient } from './client';
import { MinioClientModule } from '@kvads/minio-client-module';
import { PaymentEvmBillController } from './bill.controller';
import { PaymentEvmBillService } from './bill.service';
import { PaymentEvmBillDatabaseProvider } from './provider';

@Module({
  imports: [
    MinioClientModule,
    BullModule.registerQueue({
      name: 'payment:bill',
    }),
    EdgeDBModule.register(edgedbClient),
  ],
  providers: [
    ConfigService,
    PaymentEvmBillService,
    PaymentEvmBillDatabaseProvider,
  ],
  exports: [PaymentEvmBillService],
  controllers: [PaymentEvmBillController],
})
export class PaymentBillModule {}
