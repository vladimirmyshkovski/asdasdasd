export {
  WALLET_SERVICE_NAME,
  type WalletServiceClient,
  type WalletServiceController,
} from '@proto/billing/wallet.pb';

export {
  LEDGER_SERVICE_NAME,
  type LedgerServiceClient,
  type LedgerServiceController,
} from '@proto/billing/ledger.pb';

export {
  PLAN_SERVICE_NAME as BILLING_PLAN_SERVICE_NAME,
  type PlanServiceClient,
  type PlanServiceController,
} from '@proto/billing/plan.pb';

export {
  INVOICE_SERVICE_NAME,
  type InvoiceServiceClient,
  type InvoiceServiceController,
} from '@proto/billing/invoice.pb';

export { BILLING_PACKAGE_NAME } from '@proto/billing/wallet.pb';
