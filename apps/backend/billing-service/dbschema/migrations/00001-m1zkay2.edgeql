CREATE MIGRATION m1zkay22an2aubovjdpe3tzb6rniia4wtt7kut62kltleivlnke4ba
    ONTO initial
{
  CREATE EXTENSION pgvector VERSION '0.7';
  CREATE EXTENSION ai VERSION '1.0';
  CREATE MODULE base IF NOT EXISTS;
  CREATE SCALAR TYPE base::Platform EXTENDING enum<Telegram>;
  CREATE SCALAR TYPE default::PaymentStatus EXTENDING enum<Pending, Paid, Partial, Cancelled, Expired>;
  CREATE SCALAR TYPE default::ResourceType EXTENDING enum<USD, CmsGroups, CmsPosts, SearchApiRequests>;
  CREATE SCALAR TYPE default::TaskStatus EXTENDING enum<Pending, Processing, Completed, Failed>;
  CREATE SCALAR TYPE default::TransactionStatus EXTENDING enum<Pending, Completed, Failed>;
  CREATE SCALAR TYPE default::TransactionType EXTENDING enum<Credit, Debit, EscrowLock, EscrowRelease, Refund>;
  CREATE REQUIRED GLOBAL base::enableSoftDeliting -> std::bool {
      SET default := true;
  };
  CREATE ABSTRACT TYPE base::SoftDeleteble {
      CREATE REQUIRED PROPERTY isDeleted: std::bool {
          SET default := false;
      };
      CREATE ACCESS POLICY hide_deleted
          DENY ALL USING ((.isDeleted AND GLOBAL base::enableSoftDeliting));
      CREATE PROPERTY deletedAt: std::datetime;
      CREATE ACCESS POLICY allow_all
          ALLOW ALL ;
      CREATE INDEX ON (.isDeleted);
      CREATE INDEX ON (.deletedAt);
  };
  CREATE ABSTRACT TYPE base::Timestamp {
      CREATE REQUIRED PROPERTY createdAt: std::datetime {
          SET default := (std::datetime_of_statement());
          SET readonly := true;
      };
      CREATE REQUIRED PROPERTY updatedAt: std::datetime {
          SET default := (std::datetime_of_statement());
          CREATE REWRITE
              UPDATE 
              USING (std::datetime_of_statement());
      };
      CREATE INDEX ON (.createdAt);
      CREATE INDEX ON (.updatedAt);
  };
  CREATE TYPE default::BillingPlan EXTENDING base::Timestamp, base::SoftDeleteble {
      ALTER PROPERTY id {
          SET default := (std::uuid_generate_v4());
          SET OWNED;
          SET TYPE std::uuid;
      };
      CREATE INDEX ON (.id);
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE INDEX ON (.name);
      CREATE REQUIRED PROPERTY isActive: std::bool {
          SET default := true;
      };
      CREATE INDEX ON (.isActive);
      CREATE REQUIRED PROPERTY displayName: std::str;
      CREATE REQUIRED PROPERTY priceUsdCents: std::int64;
  };
  CREATE TYPE default::OrganizationResourceWallet EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE LINK activePlan: default::BillingPlan;
      CREATE REQUIRED PROPERTY organizationId: std::uuid;
      CREATE INDEX ON (.organizationId);
      CREATE REQUIRED PROPERTY isActive: std::bool {
          SET default := true;
      };
      CREATE INDEX ON (.isActive);
      CREATE REQUIRED PROPERTY balancesJson: std::str {
          SET default := '{}';
      };
      CREATE REQUIRED PROPERTY planExpiresAt: std::datetime;
  };
  CREATE ABSTRACT TYPE base::Currency {
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY symbol: std::str;
      CREATE INDEX ON (.name);
      CREATE INDEX ON (.symbol);
  };
  CREATE TYPE default::PaymentCurrency EXTENDING base::Currency, base::Timestamp, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY isActive: std::bool {
          SET default := true;
      };
      CREATE INDEX ON (.isActive);
      CREATE REQUIRED PROPERTY code: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.code);
  };
  CREATE TYPE default::PaymentInvoice EXTENDING base::Timestamp, base::SoftDeleteble {
      ALTER PROPERTY id {
          SET default := (std::uuid_generate_v4());
          SET OWNED;
          SET TYPE std::uuid;
      };
      CREATE INDEX ON (.id);
      CREATE REQUIRED PROPERTY status: default::PaymentStatus {
          SET default := (default::PaymentStatus.Pending);
      };
      CREATE INDEX ON (.status);
      CREATE REQUIRED PROPERTY organizationId: std::uuid;
      CREATE INDEX ON (.organizationId);
      CREATE OPTIONAL PROPERTY nowpaymentsInvoiceId: std::str;
      CREATE INDEX ON (.nowpaymentsInvoiceId);
      CREATE REQUIRED PROPERTY amountCents: std::int64;
      CREATE REQUIRED PROPERTY currencyCode: std::str;
      CREATE OPTIONAL PROPERTY nowpaymentsPaymentUrl: std::str;
      CREATE OPTIONAL PROPERTY nowpaymentsStatus: std::str;
      CREATE OPTIONAL PROPERTY planId: std::uuid;
  };
  CREATE TYPE default::PlanFeature EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE LINK plan: default::BillingPlan;
      CREATE INDEX ON (.plan);
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE INDEX ON (.name);
      CREATE REQUIRED PROPERTY resourceType: default::ResourceType;
      CREATE INDEX ON (.resourceType);
      CREATE REQUIRED PROPERTY limitMonthly: std::int64;
      CREATE REQUIRED PROPERTY unitPriceCents: std::float64;
  };
  CREATE TYPE default::Task EXTENDING base::Timestamp, base::SoftDeleteble {
      ALTER PROPERTY id {
          SET default := (std::uuid_generate_v4());
          SET OWNED;
          SET TYPE std::uuid;
      };
      CREATE INDEX ON (.id);
      CREATE REQUIRED PROPERTY status: default::TaskStatus {
          SET default := (default::TaskStatus.Pending);
      };
      CREATE INDEX ON (.status);
      CREATE REQUIRED PROPERTY organizationId: std::uuid;
      CREATE INDEX ON (.organizationId);
      CREATE REQUIRED PROPERTY executorId: std::uuid;
      CREATE INDEX ON (.executorId);
      CREATE REQUIRED PROPERTY attempts: std::int64 {
          SET default := 0;
      };
      CREATE OPTIONAL PROPERTY error: std::str;
      CREATE REQUIRED PROPERTY escrowAmountCents: std::int64;
      CREATE REQUIRED PROPERTY platformFeeCents: std::int64;
      CREATE REQUIRED PROPERTY resourceType: default::ResourceType;
      CREATE OPTIONAL PROPERTY resultJson: std::str;
      CREATE REQUIRED PROPERTY taskType: std::str;
  };
  CREATE ABSTRACT TYPE base::Amount {
      CREATE REQUIRED LINK currency: base::Currency;
      CREATE INDEX ON (.currency);
      CREATE REQUIRED PROPERTY value: std::str;
      CREATE INDEX ON (.value);
  };
  CREATE ABSTRACT TYPE base::Creator EXTENDING base::Timestamp {
      CREATE REQUIRED PROPERTY creator: std::uuid;
      CREATE INDEX ON (.creator);
  };
  CREATE ABSTRACT TYPE base::Owner EXTENDING base::Creator {
      CREATE REQUIRED PROPERTY owner: std::uuid;
      CREATE INDEX ON (.owner);
  };
  CREATE ABSTRACT TYPE base::Enabled {
      CREATE REQUIRED PROPERTY enabled: std::bool {
          SET default := false;
      };
      CREATE INDEX ON (.enabled);
  };
  CREATE ABSTRACT TYPE base::Event {
      CREATE REQUIRED PROPERTY endAt: std::datetime;
      CREATE REQUIRED PROPERTY startAt: std::datetime;
      CREATE CONSTRAINT std::expression ON ((.startAt < .endAt));
      CREATE INDEX ON (.startAt);
      CREATE INDEX ON (.endAt);
  };
  CREATE ABSTRACT TYPE base::TimestampEvent EXTENDING base::Timestamp, base::Event;
  CREATE TYPE default::TransactionLedger EXTENDING base::Timestamp {
      ALTER INDEX ON (.createdAt) SET OWNED;
      CREATE REQUIRED PROPERTY status: default::TransactionStatus;
      CREATE INDEX ON (.status);
      CREATE REQUIRED PROPERTY transactionType: default::TransactionType;
      CREATE INDEX ON (.transactionType);
      CREATE REQUIRED PROPERTY organizationId: std::uuid;
      CREATE INDEX ON (.organizationId);
      CREATE REQUIRED PROPERTY taskId: std::uuid;
      CREATE INDEX ON (.taskId);
      CREATE REQUIRED PROPERTY amountCents: std::int64;
      CREATE REQUIRED PROPERTY currentBalanceCents: std::int64;
      CREATE OPTIONAL PROPERTY description: std::str;
      CREATE OPTIONAL PROPERTY executorId: std::uuid;
      CREATE REQUIRED PROPERTY resourceType: default::ResourceType;
  };
  CREATE ABSTRACT TYPE base::Verified {
      CREATE REQUIRED PROPERTY verified: std::bool {
          SET default := false;
      };
      CREATE INDEX ON (.verified);
  };
  ALTER TYPE default::BillingPlan {
      CREATE MULTI LINK features := (.<plan[IS default::PlanFeature]);
  };
};
