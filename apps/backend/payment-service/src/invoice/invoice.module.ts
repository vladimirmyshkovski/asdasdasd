import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { EdgeDBModule } from '@kvads/edgedb-module';
import { edgedbClient } from './client';
import { MinioClientModule } from '@kvads/minio-client-module';
import { PaymentEvmInvoiceController } from './invoice.controller';
import { PaymentEvmInvoiceService } from './invoice.service';
import { PaymentEvmInvoiceDatabaseProvider } from './provider';
import { PaymentCryptoProvider } from '../common';
import { PaymentAmountModule } from '../amount';

@Module({
  imports: [
    MinioClientModule,
    BullModule.registerQueue({
      name: 'payment:invoice',
    }),
    EdgeDBModule.register(edgedbClient),
    PaymentAmountModule,
  ],
  providers: [
    ConfigService,
    PaymentEvmInvoiceDatabaseProvider,
    PaymentEvmInvoiceService,
    PaymentCryptoProvider,
  ],
  exports: [PaymentEvmInvoiceService],
  controllers: [PaymentEvmInvoiceController],
})
export class PaymentInvoiceModule {}
