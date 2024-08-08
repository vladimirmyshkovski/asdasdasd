CREATE MIGRATION m1ntviyj2vv3xzbq6cwkgjwgelj4ocihx6zeuiisebonupsrclzqya
    ONTO m1jbysxajuf43zwevagouhkyez7spxnnxkd442j6hrmdyrgiqrkhlq
{
  ALTER TYPE auth::Account {
      ALTER PROPERTY email {
          USING ((std::assert_single((SELECT
              ext::auth::EmailPasswordFactor {
                  id,
                  email
              }
          FILTER
              (.identity = GLOBAL ext::auth::ClientTokenIdentity)
          ))).email);
      };
  };
};
