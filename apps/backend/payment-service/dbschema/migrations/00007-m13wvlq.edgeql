CREATE MIGRATION m13wvlq3jvfhrdhwtkjv2vxetfavqxq5uhmo5x7kpphggjxicfbgdq
    ONTO m1nme5bg3ukuj2g6veicn7ntz5he3nvpp5kj5zg4cre4ypxnd3gvtq
{
  ALTER TYPE default::PaymentInvoice {
      CREATE PROPERTY address: std::str;
  };
};
