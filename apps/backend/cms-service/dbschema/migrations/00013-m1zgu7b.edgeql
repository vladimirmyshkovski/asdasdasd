CREATE MIGRATION m1zgu7bq34neqtymukub7675rax5r255qjqvjepyfcu7yuicas3yyq
    ONTO m1t7ioh2tkipxb2cczyacttix6bgo4ukwthpdnkg27qfzmrthudr6q
{
  ALTER TYPE default::Amount {
      DROP INDEX ON (.currency);
      DROP INDEX ON (.value);
      DROP LINK currency;
  };
  ALTER TYPE default::PublicationActionOrder {
      DROP PROPERTY processedExecutionsAmount;
      DROP LINK price;
  };
  DROP TYPE default::Amount;
  DROP TYPE default::Currency;
  CREATE TYPE default::PaymentCurrency {
      CREATE REQUIRED PROPERTY name: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.name);
      CREATE REQUIRED PROPERTY symbol: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.symbol);
  };
  CREATE TYPE default::PaymentAmount {
      CREATE REQUIRED LINK currency: default::PaymentCurrency;
      CREATE INDEX ON (.currency);
      CREATE REQUIRED PROPERTY value: std::int32;
      CREATE INDEX ON (.value);
  };
};
