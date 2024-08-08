CREATE MIGRATION m1khnosjcen6xew3g3em7vkgttnl3hqtmrqjaisfo3mmscfy6lisba
    ONTO m1vhnhfxe7njnczy2jiqyh5w6img3ggvtvz6xhzb4rnsheelxuy5mq
{
  ALTER TYPE auth::Account {
      CREATE PROPERTY email := ((std::assert_single((SELECT
          ext::auth::EmailPasswordFactor {
              email
          }
      FILTER
          (.identity = GLOBAL ext::auth::ClientTokenIdentity)
      ))).email);
  };
  ALTER GLOBAL auth::current_account USING (std::assert_single((SELECT
      auth::Account {
          id,
          email
      }
  FILTER
      (.identity = GLOBAL ext::auth::ClientTokenIdentity)
  )));
};
