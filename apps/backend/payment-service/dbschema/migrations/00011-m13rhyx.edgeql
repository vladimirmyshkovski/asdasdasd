CREATE MIGRATION m13rhyxk7a6np47ayvrna5x2oe2aukztf6xhscoancvinogpby7mea
    ONTO m12kdkdlbyetkzljcpggq2l2qx3bj6jstkv2ieds2hkp5jtcuryzea
{
  ALTER TYPE default::PaymentInvoice {
      ALTER PROPERTY address {
          SET default := '';
          CREATE CONSTRAINT std::exclusive;
          SET REQUIRED USING (<std::str>{});
      };
      ALTER PROPERTY privateKey {
          SET default := '';
          CREATE CONSTRAINT std::exclusive;
          SET REQUIRED USING (<std::str>{});
      };
  };
};
