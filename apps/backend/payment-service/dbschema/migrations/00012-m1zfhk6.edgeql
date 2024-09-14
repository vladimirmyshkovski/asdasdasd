CREATE MIGRATION m1zfhk6tnvfmcxbnjuuauirhdgljwgqp5ip2xdra76kfybh2m2kema
    ONTO m13rhyxk7a6np47ayvrna5x2oe2aukztf6xhscoancvinogpby7mea
{
  ALTER TYPE default::PaymentInvoice {
      CREATE INDEX ON (.account);
      CREATE INDEX ON (.address);
  };
  ALTER TYPE default::PaymentEvmInvoice {
      CREATE INDEX ON (.txHash);
      CREATE INDEX ON (.chainId);
  };
};
