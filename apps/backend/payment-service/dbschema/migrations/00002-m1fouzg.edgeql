CREATE MIGRATION m1fouzglpsgd76bjtmgrvoeyl3zsg25pkpir5jsovzegtd3dh5fpqa
    ONTO m13zfj4dvl5l24poqkvvjieeu7japfbsvoobnf6dxohdhhhjmc76yq
{
  ALTER TYPE default::PaymentEvmInvoice {
      ALTER PROPERTY transactionHash {
          SET REQUIRED USING (<std::str>{});
      };
  };
};
