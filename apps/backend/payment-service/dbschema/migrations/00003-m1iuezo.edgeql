CREATE MIGRATION m1iuezol5phc7qei7s7wapwkgcj4ytvgzecbn7hx2xz6fbllu5tqka
    ONTO m1fouzglpsgd76bjtmgrvoeyl3zsg25pkpir5jsovzegtd3dh5fpqa
{
  ALTER TYPE default::PaymentInvoice {
      DROP INDEX ON (.account);
  };
  ALTER TYPE default::PaymentInvoice {
      ALTER PROPERTY account {
          RENAME TO organizationId;
      };
  };
  ALTER TYPE default::PaymentInvoice {
      CREATE INDEX ON (.organizationId);
  };
};
