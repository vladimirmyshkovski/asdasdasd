CREATE MIGRATION m1orxv7sihkf43ichg7geqjrfrqlkge756bcb7mtctluh47cmfnuva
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
      CREATE PROPERTY deletedAt: std::datetime;
  };
  CREATE ABSTRACT TYPE base::Currency {
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY symbol: std::str;
  };
  CREATE ABSTRACT TYPE base::Amount {
      CREATE REQUIRED LINK currency: base::Currency;
      CREATE REQUIRED PROPERTY value: std::str;
  };
  CREATE ABSTRACT TYPE base::Event {
      CREATE REQUIRED PROPERTY endAt: std::datetime;
      CREATE REQUIRED PROPERTY startAt: std::datetime;
      CREATE CONSTRAINT std::expression ON ((.startAt < .endAt));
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
  };
  CREATE ABSTRACT TYPE default::PaymentBill EXTENDING base::Timestamp, base::Event {
      CREATE REQUIRED LINK amount: base::Amount;
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE PROPERTY payedAt: std::datetime;
  };
  CREATE TYPE default::PaymentEvmBill EXTENDING default::PaymentBill {
      CREATE REQUIRED PROPERTY chainId: std::str;
      CREATE PROPERTY txHash: std::str;
  };
  CREATE ABSTRACT TYPE base::Creator EXTENDING base::Timestamp {
      CREATE REQUIRED PROPERTY creator: std::uuid;
  };
  CREATE ABSTRACT TYPE base::Owner EXTENDING base::Creator {
      CREATE REQUIRED PROPERTY owner: std::uuid;
  };
  CREATE ABSTRACT TYPE base::Enabled {
      CREATE REQUIRED PROPERTY enabled: std::bool {
          SET default := false;
      };
  };
  CREATE ABSTRACT TYPE base::TimestampEvent EXTENDING base::Timestamp, base::Event;
  CREATE ABSTRACT TYPE base::Verified {
      CREATE REQUIRED PROPERTY verified: std::bool {
          SET default := false;
      };
  };
  CREATE TYPE default::PaymentPlan {
      CREATE REQUIRED PROPERTY duration: std::duration;
      CREATE REQUIRED PROPERTY name: std::str;
  };
  ALTER TYPE default::PaymentBill {
      CREATE REQUIRED LINK plan: default::PaymentPlan;
      CREATE PROPERTY active := (((.payedAt + .plan.duration) < (std::datetime_of_statement() + .plan.duration)));
  };
  ALTER TYPE default::PaymentPlan {
      CREATE MULTI LINK bills := (.<plan[IS default::PaymentBill]);
  };
  CREATE SCALAR TYPE base::Platform EXTENDING enum<Telegram>;
};
