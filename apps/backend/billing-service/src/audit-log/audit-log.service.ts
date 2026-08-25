import { Injectable, Logger } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';

export type AuditAction =
  | 'InvoiceCreate'
  | 'InvoiceWebhookReceived'
  | 'InvoicePaid'
  | 'InvoicePartial'
  | 'InvoiceCancelled'
  | 'InvoiceExpired'
  | 'EscrowLock'
  | 'EscrowRelease'
  | 'WalletCredit'
  | 'WalletDebit'
  | 'PlanActivate'
  | 'ResourceConsume';

export interface RecordAuditActionInput {
  actorId?: string;
  actorPlatform?: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  paymentInvoiceId?: string;
  amountCents?: number;
  currencyCode?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Inline EdgeQL — intentionally avoids @gel/generate regen cycle.
 *
 * Billing-service shape:
 * - actorId/actorPlatform are properties (not links) — billing-service has no
 *   Account type. Caller passes a stringified identifier (e.g. 'nowpayments:webhook',
 *   'system:escrow-worker', or 'api-gateway:<organizationId>').
 * - paymentInvoiceId is an optional link to PaymentInvoice (billing-specific resource).
 * - amountCents + currencyCode are first-class properties (instead of nested in
 *   metadata) so we can query "all USD credit events above $100" without parsing JSON.
 */
const INSERT_AUDIT_LOG_EDGQL = `
  insert default::AuditLogEntry {
    actorId := <optional str>$actorId,
    actorPlatform := <optional str>$actorPlatform,
    action := <default::AuditAction>$action,
    resourceType := <str>$resourceType,
    resourceId := <uuid>$resourceId,
    paymentInvoice := <default::PaymentInvoice><uuid>$paymentInvoiceId,
    amountCents := <optional int64>$amountCents,
    currencyCode := <optional str>$currencyCode,
    metadata := <optional json>$metadata,
  }
`;

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(private readonly $gel: GelService) {}

  async recordAction(input: RecordAuditActionInput): Promise<void> {
    try {
      await this.$gel.client.querySingle(INSERT_AUDIT_LOG_EDGQL, {
        actorId: input.actorId ?? null,
        actorPlatform: input.actorPlatform ?? null,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId,
        paymentInvoiceId: input.paymentInvoiceId ?? null,
        amountCents: input.amountCents ?? null,
        currencyCode: input.currencyCode ?? null,
        metadata: input.metadata ?? null,
      });
    } catch (error) {
      // Audit failures must NEVER break business logic.
      // Billing is money — a failed credit/escrow would be far worse than a
      // missing audit entry. Same trade-off as auth/cms/telegram AuditLogService.
      this.logger.error(
        `Failed to record audit action ${input.action} on ${input.resourceType}:${input.resourceId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
