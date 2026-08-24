CREATE MIGRATION m1nipcw76hlfpydkor7jstgru6qfkt4kvirjxc5efaq67xkq5h3zfa
    ONTO m1zkay22an2aubovjdpe3tzb6rniia4wtt7kut62kltleivlnke4ba
{
  CREATE SCALAR TYPE default::AuditAction EXTENDING enum<InvoiceCreate, InvoiceWebhookReceived, InvoicePaid, InvoicePartial, InvoiceCancelled, InvoiceExpired, EscrowLock, EscrowRelease, WalletCredit, WalletDebit, PlanActivate, ResourceConsume>;
  CREATE SCALAR TYPE default::BillingPeriod EXTENDING enum<Monthly, Yearly>;
  CREATE TYPE default::AuditLogEntry {
      CREATE REQUIRED PROPERTY action: default::AuditAction;
      CREATE INDEX ON (.action);
      CREATE REQUIRED PROPERTY createdAt: std::datetime {
          SET default := (std::datetime_current());
      };
      CREATE INDEX ON (.createdAt);
      CREATE LINK paymentInvoice: default::PaymentInvoice {
          ON TARGET DELETE ALLOW;
      };
      CREATE INDEX ON (.paymentInvoice);
      CREATE PROPERTY actorId: std::str {
          CREATE CONSTRAINT std::max_len_value(128);
      };
      CREATE PROPERTY actorPlatform: std::str {
          CREATE CONSTRAINT std::max_len_value(32);
      };
      CREATE PROPERTY amountCents: std::int64;
      CREATE PROPERTY currencyCode: std::str {
          CREATE CONSTRAINT std::max_len_value(16);
      };
      CREATE PROPERTY metadata: std::json;
      CREATE REQUIRED PROPERTY resourceId: std::uuid;
      CREATE REQUIRED PROPERTY resourceType: std::str {
          CREATE CONSTRAINT std::max_len_value(64);
      };
  };
  ALTER TYPE default::BillingPlan {
      CREATE REQUIRED PROPERTY period: default::BillingPeriod {
          SET REQUIRED USING (<default::BillingPeriod>{});
      };
  };
  CREATE TYPE default::IdempotencyKey EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY key: std::str;
      CREATE REQUIRED PROPERTY organizationId: std::uuid;
      CREATE CONSTRAINT std::exclusive ON ((.organizationId, .key));
      CREATE INDEX ON (.key);
      CREATE INDEX ON (.organizationId);
      CREATE REQUIRED PROPERTY expiresAt: std::datetime;
      CREATE REQUIRED PROPERTY responseJson: std::str;
  };
  ALTER TYPE default::PlanFeature {
      ALTER PROPERTY unitPriceCents {
          SET TYPE std::int64 USING (<std::int64>.unitPriceCents);
      };
  };
};
