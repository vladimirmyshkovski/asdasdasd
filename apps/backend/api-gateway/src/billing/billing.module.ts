import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import {
  BILLING_PLAN_SERVICE_CLIENT_OPTIONS,
  INVOICE_SERVICE_CLIENT_OPTIONS,
  LEDGER_SERVICE_CLIENT_OPTIONS,
  ORGANIZATION_SERVICE_CLIENT_OPTIONS,
  WALLET_SERVICE_CLIENT_OPTIONS,
} from '../common/options/client.options';
import { AuthModule } from '../auth/auth.module';
import { BillingResolver } from './billing.resolver';
import { BillingService } from './billing.service';
import { WalletGrpcService } from './wallet.client';
import { LedgerGrpcService } from './ledger.client';
import { PlanGrpcService } from './plan.client';
import { InvoiceGrpcService } from './invoice.client';
import { NowPaymentsWebhookController } from './nowpayments-webhook.controller';

@Module({
  imports: [
    ClientsModule.register([
      ORGANIZATION_SERVICE_CLIENT_OPTIONS,
      WALLET_SERVICE_CLIENT_OPTIONS,
      LEDGER_SERVICE_CLIENT_OPTIONS,
      BILLING_PLAN_SERVICE_CLIENT_OPTIONS,
      INVOICE_SERVICE_CLIENT_OPTIONS,
    ]),
    AuthModule,
  ],
  providers: [
    BillingResolver,
    BillingService,
    WalletGrpcService,
    LedgerGrpcService,
    PlanGrpcService,
    InvoiceGrpcService,
  ],
  controllers: [NowPaymentsWebhookController],
  exports: [
    BillingResolver,
    BillingService,
    WalletGrpcService,
    LedgerGrpcService,
    PlanGrpcService,
    InvoiceGrpcService,
  ],
})
export class BillingModule {}
