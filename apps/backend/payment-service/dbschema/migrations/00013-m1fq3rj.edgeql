CREATE MIGRATION m1fq3rjat2hga4ato4zxjer67ggazggxcuy7cgssgfnk636s7ttitq
    ONTO m1zfhk6tnvfmcxbnjuuauirhdgljwgqp5ip2xdra76kfybh2m2kema
{
  ALTER TYPE default::PaymentInvoice {
      CREATE INDEX ON (.payedAt);
  };
};
