CREATE MIGRATION m1vhnhfxe7njnczy2jiqyh5w6img3ggvtvz6xhzb4rnsheelxuy5mq
    ONTO initial
{
  CREATE EXTENSION pgvector VERSION '0.5';
  CREATE EXTENSION pgcrypto VERSION '1.3';
  CREATE EXTENSION auth VERSION '1.0';
  CREATE EXTENSION ai VERSION '1.0';
  CREATE MODULE auth IF NOT EXISTS;
  CREATE TYPE auth::Account {
      CREATE REQUIRED LINK identity: ext::auth::Identity;
  };
  CREATE GLOBAL auth::current_account := (std::assert_single((SELECT
      auth::Account
  FILTER
      (.identity = GLOBAL ext::auth::ClientTokenIdentity)
  )));
};
