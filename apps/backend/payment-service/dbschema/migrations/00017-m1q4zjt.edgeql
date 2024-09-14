CREATE MIGRATION m1q4zjtkcavmzz755d7eskjjl62pnuubduw67o7glga3ktlu74f2eq
    ONTO m1tv236ksqlmovenlbibn3h4ro3uajc33anuktm3lanovdrjechhuq
{
  ALTER TYPE default::PaymentEvmInvoice {
      ALTER PROPERTY confiredAt {
          RENAME TO confirmedAt;
      };
  };
};
