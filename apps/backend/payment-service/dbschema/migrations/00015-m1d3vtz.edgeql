CREATE MIGRATION m1d3vtzuwj5dy6yzqdjitkkrchwfxkr7qrlrbfvjvf6it25v46isvq
    ONTO m1i3se5sfw5wpwhiw336w6pqt6tzkfhryv6glc3bm65dl7mukpv74a
{
  ALTER TYPE default::PaymentEvmInvoice {
      ALTER PROPERTY transactionHash {
          SET default := '';
          SET REQUIRED USING (<std::str>{});
      };
  };
};
