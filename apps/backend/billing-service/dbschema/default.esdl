using extension ai;

module default {
  # === Enums ===
  scalar type ResourceType extending enum<USD, CmsGroups, CmsPosts, SearchApiRequests>;
  scalar type TransactionType extending enum<Credit, Debit, EscrowLock, EscrowRelease, Refund>;
  scalar type TransactionStatus extending enum<Pending, Completed, Failed>;
  scalar type PaymentStatus extending enum<Pending, Paid, Partial, Cancelled, Expired>;
  scalar type TaskStatus extending enum<Pending, Processing, Completed, Failed>;
  scalar type BillingPeriod extending enum<Monthly, Yearly>;

  # === PaymentCurrency ===
  type PaymentCurrency extending base::Currency, base::Timestamp, base::SoftDeleteble {
    required code: str {
      constraint exclusive;
    }
    required isActive: bool { default := true };

    index on (.code);
    index on (.isActive);
  }

  # === BillingPlan ===
  type BillingPlan extending base::Timestamp, base::SoftDeleteble {
    overloaded id: uuid {
      default := uuid_generate_v4();
    }
    required name: str;
    required displayName: str;
    required priceUsdCents: int64;
    required period: BillingPeriod;
    required isActive: bool { default := true };

    multi link features := .<plan[is PlanFeature];

    index on (.id);
    index on (.isActive);
    index on (.name);
  }

  # === PlanFeature ===
  type PlanFeature extending base::Timestamp, base::SoftDeleteble {
    required name: str;
    required limitMonthly: int64;
    required unitPriceCents: int64;
    required resourceType: ResourceType;

    link plan: BillingPlan;

    index on (.name);
    index on (.resourceType);
    index on (.plan);
  }

  # === OrganizationResourceWallet ===
  type OrganizationResourceWallet extending base::Timestamp, base::SoftDeleteble {
    required organizationId: uuid;
    required balancesJson: str { default := '{}' };
    link activePlan: BillingPlan;
    required planExpiresAt: datetime;
    required isActive: bool { default := true };

    index on (.organizationId);
    index on (.isActive);
  }

  # === TransactionLedger ===
  type TransactionLedger extending base::Timestamp {
    required organizationId: uuid;
    required taskId: uuid;
    required transactionType: TransactionType;
    required amountCents: int64;
    required resourceType: ResourceType;
    required status: TransactionStatus;
    required currentBalanceCents: int64;
    optional executorId: uuid;
    optional description: str;

    index on (.organizationId);
    index on (.taskId);
    index on (.transactionType);
    index on (.createdAt);
    index on (.status);
  }

  # === Task ===
  type Task extending base::Timestamp, base::SoftDeleteble {
    overloaded id: uuid {
      default := uuid_generate_v4();
    }
    required organizationId: uuid;
    required taskType: str;
    required status: TaskStatus { default := TaskStatus.Pending };
    required escrowAmountCents: int64;
    required resourceType: ResourceType;
    required executorId: uuid;
    required platformFeeCents: int64;
    optional error: str;
    optional resultJson: str;
    required attempts: int64 { default := 0 };

    index on (.id);
    index on (.organizationId);
    index on (.status);
    index on (.executorId);
  }

  # === IdempotencyKey ===
  # Stores cached gRPC responses for client retries with the same
  # Idempotency-Key. Unique per (organizationId, key). TTL is enforced
  # at lookup time (server-side), not via database constraint — see
  # IdempotencyService.getCachedResponse.
  type IdempotencyKey extending base::Timestamp, base::SoftDeleteble {
    required organizationId: uuid;
    required key: str;
    required responseJson: str;
    required expiresAt: datetime;

    index on (.organizationId);
    index on (.key);
    constraint exclusive on ((.organizationId, .key));
  }

  # === PaymentInvoice ===
  type PaymentInvoice extending base::Timestamp, base::SoftDeleteble {
    overloaded id: uuid {
      default := uuid_generate_v4();
    }
    required organizationId: uuid;
    required amountCents: int64;
    required currencyCode: str;
    required status: PaymentStatus { default := PaymentStatus.Pending };
    optional planId: uuid;
    optional nowpaymentsInvoiceId: str;
    optional nowpaymentsPaymentUrl: str;
    optional nowpaymentsStatus: str;

    index on (.id);
    index on (.organizationId);
    index on (.status);
    index on (.nowpaymentsInvoiceId);
  }

  # AuditLog (Task #41.3)
  scalar type AuditAction extending enum<
    InvoiceCreate,
    InvoiceWebhookReceived,
    InvoicePaid,
    InvoicePartial,
    InvoiceCancelled,
    InvoiceExpired,
    EscrowLock,
    EscrowRelease,
    WalletCredit,
    WalletDebit,
    PlanActivate,
    ResourceConsume
  >;

  type AuditLogEntry {
    property actorId: str {
      constraint max_len_value(128);
    };
    property actorPlatform: str {
      constraint max_len_value(32);
    };
    required property action -> AuditAction;
    required property resourceType: str {
      constraint max_len_value(64);
    };
    required property resourceId: uuid;
    link paymentInvoice -> PaymentInvoice {
      on target delete allow;
    };
    property amountCents: int64;
    property currencyCode: str {
      constraint max_len_value(16);
    };
    property metadata: json;
    required property createdAt: datetime {
      default := std::datetime_current();
    };

    index on (.action);
    index on (.paymentInvoice);
    index on (.createdAt);
  }
}
