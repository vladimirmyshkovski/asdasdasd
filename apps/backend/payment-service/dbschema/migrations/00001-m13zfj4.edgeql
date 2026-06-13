CREATE MIGRATION m13zfj4dvl5l24poqkvvjieeu7japfbsvoobnf6dxohdhhhjmc76yq
    ONTO initial
{
  CREATE EXTENSION pgvector VERSION '0.5';
  CREATE EXTENSION ai VERSION '1.0';
  CREATE MODULE base IF NOT EXISTS;
  CREATE REQUIRED GLOBAL base::enableSoftDeliting -> std::bool {
      SET default := true;
  };
  CREATE ABSTRACT TYPE base::SoftDeleteble {
      CREATE REQUIRED PROPERTY isDeleted: std::bool {
          SET default := false;
      };
      CREATE ACCESS POLICY hide_deleted
          DENY ALL USING ((.isDeleted AND GLOBAL base::enableSoftDeliting));
      CREATE ACCESS POLICY allow_all
          ALLOW ALL ;
      CREATE INDEX ON (.isDeleted);
      CREATE PROPERTY deletedAt: std::datetime;
      CREATE INDEX ON (.deletedAt);
  };
  CREATE ABSTRACT TYPE base::Amount {
      CREATE REQUIRED PROPERTY value: std::int32;
      CREATE INDEX ON (.value);
  };
  CREATE ABSTRACT TYPE base::Currency {
      CREATE REQUIRED PROPERTY name: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY symbol: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.name);
      CREATE INDEX ON (.symbol);
  };
  CREATE TYPE default::PaymentCurrency EXTENDING base::Currency {
      CREATE REQUIRED PROPERTY chainId: std::str;
      CREATE INDEX ON (.chainId);
      CREATE REQUIRED PROPERTY decimalPlaces: std::int32;
  };
  CREATE TYPE default::PaymentAmount EXTENDING base::Amount {
      CREATE REQUIRED LINK currency: default::PaymentCurrency;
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
  CREATE SCALAR TYPE default::PaymentInvoiceStatus EXTENDING enum<Created, Payed, Received, Confirmed, Canceled, Expired>;
  CREATE ABSTRACT TYPE default::PaymentInvoice EXTENDING base::Timestamp, base::Event {
      CREATE REQUIRED LINK amount: default::PaymentAmount;
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE REQUIRED PROPERTY address: std::str;
      CREATE PROPERTY payedAt: std::datetime;
      CREATE REQUIRED PROPERTY privateKey: std::str;
      CREATE REQUIRED PROPERTY status: default::PaymentInvoiceStatus {
          SET default := (default::PaymentInvoiceStatus.Created);
      };
      CREATE INDEX ON (.account);
      CREATE INDEX ON (.status);
      CREATE INDEX ON (.address);
      CREATE INDEX ON (.payedAt);
  };
  CREATE TYPE default::PaymentEvmInvoice EXTENDING default::PaymentInvoice {
      CREATE PROPERTY transactionHash: std::str;
      CREATE INDEX ON (.transactionHash);
      CREATE PROPERTY confirmedAt: std::datetime;
      CREATE INDEX ON (.confirmedAt);
  };
  CREATE TYPE default::PaymentOperation EXTENDING base::Timestamp {
      CREATE REQUIRED LINK amount: default::PaymentAmount;
      CREATE INDEX ON (.amount);
      CREATE REQUIRED PROPERTY from: std::uuid;
      CREATE INDEX ON (.from);
      CREATE REQUIRED PROPERTY to: std::uuid;
      CREATE INDEX ON (.to);
      CREATE PROPERTY contentId: std::uuid;
  };
  CREATE ABSTRACT TYPE base::Verified {
      CREATE REQUIRED PROPERTY verified: std::bool {
          SET default := false;
      };
      CREATE INDEX ON (.verified);
  };
  CREATE TYPE default::PaymentPlan {
      CREATE REQUIRED LINK amount: default::PaymentAmount;
      CREATE REQUIRED PROPERTY duration: std::duration;
      CREATE REQUIRED PROPERTY name: std::str;
  };
  CREATE TYPE default::PaymentPlanConfiguration {
      CREATE REQUIRED PROPERTY cmsPlans: std::int32 {
          SET default := 5;
          CREATE CONSTRAINT std::max_value(1000);
          CREATE CONSTRAINT std::min_value(0);
      };
      CREATE REQUIRED PROPERTY cmsPubliations: std::int32 {
          SET default := 1000;
          CREATE CONSTRAINT std::max_value(1000000000);
          CREATE CONSTRAINT std::min_value(0);
      };
      CREATE REQUIRED PROPERTY telegramApps: std::int32 {
          SET default := 1;
          CREATE CONSTRAINT std::max_value(100);
          CREATE CONSTRAINT std::min_value(0);
      };
      CREATE REQUIRED PROPERTY telegramBots: std::int32 {
          SET default := 1;
          CREATE CONSTRAINT std::max_value(100);
          CREATE CONSTRAINT std::min_value(0);
      };
      CREATE REQUIRED PROPERTY telegramChannels: std::int32 {
          SET default := 5;
          CREATE CONSTRAINT std::max_value(1000);
          CREATE CONSTRAINT std::min_value(0);
      };
  };
  CREATE SCALAR TYPE base::Platform EXTENDING enum<Telegram>;
};
