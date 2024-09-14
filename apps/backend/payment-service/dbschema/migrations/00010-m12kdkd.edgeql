CREATE MIGRATION m12kdkdlbyetkzljcpggq2l2qx3bj6jstkv2ieds2hkp5jtcuryzea
    ONTO m1ssl2h3xgnhblq47grwa3ytthhl246ajjh24dca2i4xqkcp7d6t4q
{
  ALTER TYPE default::PaymentInvoice {
      CREATE PROPERTY address: std::str;
  };
};
