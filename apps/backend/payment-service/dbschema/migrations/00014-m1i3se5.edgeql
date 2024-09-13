CREATE MIGRATION m1i3se5sfw5wpwhiw336w6pqt6tzkfhryv6glc3bm65dl7mukpv74a
    ONTO m1fq3rjat2hga4ato4zxjer67ggazggxcuy7cgssgfnk636s7ttitq
{
  ALTER TYPE default::PaymentEvmInvoice {
      DROP INDEX ON (.txHash);
  };
  ALTER TYPE default::PaymentEvmInvoice {
      ALTER PROPERTY txHash {
          RENAME TO transactionHash;
      };
  };
  ALTER TYPE default::PaymentEvmInvoice {
      CREATE INDEX ON (.transactionHash);
  };
};
