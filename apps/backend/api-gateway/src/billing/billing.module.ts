import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import {
  WALLET_SERVICE_CLIENT_OPTIONS,
  LEDGER_SERVICE_CLIENT_OPTIONS,
  BILLING_PLAN_SERVICE_CLIENT_OPTIONS,
  INVOICE_SERVICE_CLIENT_OPTIONS,
} from '../common/options/client.options';
import { BillingResolver } from './billing.resolver';
import { WalletGrpcService } from './wallet.client';
import { LedgerGrpcService } from './ledger.client';
import { PlanGrpcService } from './plan.client';
import { InvoiceGrpcService } from './invoice.client';
import { NowPaymentsWebhookController } from './nowpayments-webhook.controller';

@Module({
  imports: [
    ClientsModule.register([
      WALLET_SERVICE_CLIENT_OPTIONS,
      LEDGER_SERVICE_CLIENT_OPTIONS,
      BILLING_PLAN_SERVICE_CLIENT_OPTIONS,
      INVOICE_SERVICE_CLIENT_OPTIONS,
    ]),
  ],
  providers: [
    BillingResolver,
    WalletGrpcService,
    LedgerGrpcService,
    PlanGrpcService,
    InvoiceGrpcService,
  ],
  controllers: [NowPaymentsWebhookController],
  exports: [
    BillingResolver,
    WalletGrpcService,
    LedgerGrpcService,
    PlanGrpcService,
    InvoiceGrpcService,
  ],
})
export class BillingModule {}
