CREATE MIGRATION m15bgqq2dlaoqtchbpwibcw6calv6otv5mp3sqvyjgr753ikfr2dhq
    ONTO m1xkmfaopmzrsts5v3bfn2u4phwknjyhj7uuscokupjvonb265rqmq
{
  ALTER TYPE auth::Account {
      ALTER PROPERTY email {
          USING ((std::assert_single((SELECT
              ext::auth::EmailPasswordFactor {
                  id,
                  email
              }
          FILTER
              (.identity.id = auth::Account.identity.id)
          ))).email);
      };
  };
};
