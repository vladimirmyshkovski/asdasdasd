CREATE MIGRATION m1wt7jhltp74ftbwjirn6la3ipqcrkqkskgwrf575alwafg3f6ye4a
    ONTO m17exrhnth2itws7ze7oi52fvifv355b3jkc2ywackh5bo3urlxu6q
{
  ALTER TYPE base::Amount {
      DROP LINK currency;
  };
  CREATE TYPE default::PaymentCurrency EXTENDING base::Currency;
  ALTER TYPE default::PaymentAmount {
      CREATE REQUIRED LINK currency: default::PaymentCurrency {
          SET REQUIRED USING (<default::PaymentCurrency>{});
      };
  };
};
