CREATE MIGRATION m1qvmlxhunqjjzs4g5at4m2f3ueaul547yrworb25sji5g4slctmoa
    ONTO m1hgxml7lo2omdxkppksbboaodoncd4zp7q5gooqxmrq6qqeipvvma
{
  ALTER TYPE auth::Account {
      ALTER PROPERTY email {
          USING ((std::assert_single((SELECT
              ext::auth::EmailPasswordFactor {
                  id,
                  email
              }
          FILTER
              (.identity = .identity)
          ))).email);
      };
  };
};
