CREATE MIGRATION m1tv236ksqlmovenlbibn3h4ro3uajc33anuktm3lanovdrjechhuq
    ONTO m1d3vtzuwj5dy6yzqdjitkkrchwfxkr7qrlrbfvjvf6it25v46isvq
{
  ALTER TYPE default::PaymentEvmInvoice {
      CREATE PROPERTY confiredAt: std::datetime;
  };
};
