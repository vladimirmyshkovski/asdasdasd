CREATE MIGRATION m1jm32u6vge72rkhygvgh74a4ynsa7fiddnnv365ltnkfbnkxh2njq
    ONTO m1kdba33nn53cumq2kmvmifjaho3nwsar7xqnvgwylsef2pv6rh4eq
{
  ALTER TYPE auth::User {
      CREATE REQUIRED LINK identity: ext::auth::Identity {
          SET REQUIRED USING (<ext::auth::Identity>{});
      };
  };
  DROP TYPE auth::Account;
  ALTER TYPE auth::User {
      ALTER PROPERTY password {
          RENAME TO name;
      };
      DROP PROPERTY email;
  };
  CREATE GLOBAL auth::current_user := (std::assert_single((SELECT
      auth::User
  FILTER
      (.identity = GLOBAL ext::auth::ClientTokenIdentity)
  )));
};
