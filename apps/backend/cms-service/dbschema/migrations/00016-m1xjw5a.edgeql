CREATE MIGRATION m1xjw5axrtytemsys4oyglccw2ai2cu77xanls4x6fywhmoiudutga
    ONTO m1jwrb5ewy534h4rts7jjhogf3qqy6arbkpys5ww56ru54kuccwiiq
{
  ALTER TYPE default::PaymentAmount {
      DROP INDEX ON (.currency);
      DROP INDEX ON (.value);
      DROP LINK currency;
  };
  ALTER TYPE default::PublicationActionOrder {
      DROP PROPERTY processedExecutionsAmount;
      DROP LINK price;
  };
  DROP TYPE default::PaymentAmount;
  DROP TYPE default::PaymentCurrency;
  CREATE TYPE default::PublicationActionOrderCurrency {
      CREATE REQUIRED PROPERTY name: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.name);
      CREATE REQUIRED PROPERTY symbol: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.symbol);
  };
  CREATE TYPE default::PublicationActionOrderPrice {
      CREATE REQUIRED LINK currency: default::PublicationActionOrderCurrency;
      CREATE INDEX ON (.currency);
      CREATE REQUIRED PROPERTY value: std::int32;
      CREATE INDEX ON (.value);
  };
};
