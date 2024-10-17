CREATE MIGRATION m1lwe42w7xmh6fm2de4r565b3vlveuj55hnwnbuxik76owfi2wejva
    ONTO m1hkrqewilpy6hernp4z2nnnf7kh7yw4xkzdexqyzjl54akir32zdq
{
  ALTER TYPE auth::Account {
      ALTER PROPERTY email {
          USING ((std::assert_single((SELECT
              ext::auth::EmailPasswordFactor {
                  id,
                  email
              }
          FILTER
              (ext::auth::EmailPasswordFactor.identity = GLOBAL ext::auth::ClientTokenIdentity)
          ))).email);
      };
  };
};
