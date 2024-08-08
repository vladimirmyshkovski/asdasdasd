CREATE MIGRATION m1jrevncgmpu5ezrjrsokbyebzbsiumbzbl7q55ghxkrpcm63ioolq
    ONTO initial
{
  CREATE EXTENSION pgvector VERSION '0.5';
  CREATE EXTENSION pgcrypto VERSION '1.3';
  CREATE EXTENSION auth VERSION '1.0';
  CREATE EXTENSION ai VERSION '1.0';
  CREATE MODULE auth IF NOT EXISTS;
  CREATE TYPE auth::Account {
      CREATE REQUIRED LINK identity: ext::auth::Identity;
      CREATE PROPERTY email := ((std::assert_single((SELECT
          ext::auth::EmailPasswordFactor {
              id,
              email
          }
      FILTER
          (.identity = GLOBAL ext::auth::ClientTokenIdentity)
      ))).email);
  };
  CREATE GLOBAL auth::current_account := (std::assert_single((SELECT
      auth::Account {
          id,
          email
      }
  FILTER
      (.identity = GLOBAL ext::auth::ClientTokenIdentity)
  )));
};
