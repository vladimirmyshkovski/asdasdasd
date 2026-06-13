CREATE MIGRATION m1xkmfaopmzrsts5v3bfn2u4phwknjyhj7uuscokupjvonb265rqmq
    ONTO m1gn23evikexvypu5erjewpvr3avqiunlusrn4xvca3ghiekbop3yq
{
  ALTER TYPE auth::Account {
      ALTER PROPERTY email {
          USING ((std::assert_single((SELECT
              ext::auth::EmailPasswordFactor {
                  id,
                  email
              }
          FILTER
              (ext::auth::EmailPasswordFactor.identity.id = auth::Account.identity.id)
          ))).email);
      };
  };
};
