CREATE MIGRATION m1gn23evikexvypu5erjewpvr3avqiunlusrn4xvca3ghiekbop3yq
    ONTO m1qvmlxhunqjjzs4g5at4m2f3ueaul547yrworb25sji5g4slctmoa
{
  ALTER TYPE auth::Account {
      ALTER PROPERTY email {
          USING ((std::assert_single((SELECT
              ext::auth::EmailPasswordFactor {
                  id,
                  email
              }
          FILTER
              (ext::auth::EmailPasswordFactor.identity.id = .identity.id)
          ))).email);
      };
  };
};
