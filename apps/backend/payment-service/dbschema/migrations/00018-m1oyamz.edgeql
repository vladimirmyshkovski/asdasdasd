CREATE MIGRATION m1oyamztntw4gnjuoci3vdjifz3tqsrq54ttr5z2b2saiehkwxvnjq
    ONTO m1q4zjtkcavmzz755d7eskjjl62pnuubduw67o7glga3ktlu74f2eq
{
  ALTER TYPE base::Amount {
      CREATE INDEX ON (.value);
  };
  ALTER TYPE base::Timestamp {
      CREATE INDEX ON (.createdAt);
      CREATE INDEX ON (.updatedAt);
  };
  ALTER TYPE base::Creator {
      CREATE INDEX ON (.creator);
  };
  ALTER TYPE base::Owner {
      CREATE INDEX ON (.owner);
  };
  ALTER TYPE base::Enabled {
      CREATE INDEX ON (.enabled);
  };
  ALTER TYPE base::Event {
      CREATE INDEX ON (.startAt);
      CREATE INDEX ON (.endAt);
  };
  ALTER TYPE default::PaymentEvmInvoice {
      CREATE INDEX ON (.confirmedAt);
  };
  ALTER TYPE base::SoftDeleteble {
      CREATE INDEX ON (.isDeleted);
      CREATE INDEX ON (.deletedAt);
  };
  CREATE TYPE default::PaymentOperation EXTENDING base::Timestamp {
      CREATE REQUIRED LINK amount: default::PaymentAmount;
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE REQUIRED PROPERTY income: std::bool {
          SET default := true;
      };
      CREATE INDEX ON (.amount);
      CREATE INDEX ON (.income);
  };
  ALTER TYPE base::Verified {
      CREATE INDEX ON (.verified);
  };
  ALTER TYPE default::PaymentEvmInvoice {
      CREATE TRIGGER log_update
          AFTER UPDATE 
          FOR EACH DO (INSERT
              default::PaymentOperation
              {
                  income := true,
                  amount := __new__.amount,
                  account := __new__.account
              });
  };
};
