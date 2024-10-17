CREATE MIGRATION m1hgxml7lo2omdxkppksbboaodoncd4zp7q5gooqxmrq6qqeipvvma
    ONTO m1lwe42w7xmh6fm2de4r565b3vlveuj55hnwnbuxik76owfi2wejva
{
  ALTER TYPE auth::Account {
      ALTER PROPERTY email {
          USING ((std::assert_single((SELECT
              ext::auth::EmailPasswordFactor {
                  id,
                  email
              }
          FILTER
              (ext::auth::EmailPasswordFactor.identity.id = (GLOBAL ext::auth::ClientTokenIdentity).id)
          ))).email);
      };
  };
};
