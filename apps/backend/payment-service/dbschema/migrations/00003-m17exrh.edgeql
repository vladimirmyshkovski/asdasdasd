CREATE MIGRATION m17exrhnth2itws7ze7oi52fvifv355b3jkc2ywackh5bo3urlxu6q
    ONTO m1oqh4y2d6k5w6xaclsc7snjw53wg7coxltz75nouiwiendcvcapvq
{
  ALTER TYPE base::Amount {
      ALTER PROPERTY value {
          SET TYPE std::int32 USING (<std::int32>.value);
      };
  };
  CREATE TYPE default::PaymentAmount EXTENDING base::Amount;
  ALTER TYPE default::PaymentBill {
      ALTER LINK amount {
          SET TYPE default::PaymentAmount USING (.amount[IS default::PaymentAmount]);
      };
  };
};
