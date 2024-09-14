CREATE MIGRATION m1agzrqvr2ymht52xgfb5cz2n2hoquia7irmhwuc2ertniizs5zg7q
    ONTO m13wvlq3jvfhrdhwtkjv2vxetfavqxq5uhmo5x7kpphggjxicfbgdq
{
  ALTER TYPE default::PaymentInvoice {
      ALTER PROPERTY address {
          RENAME TO privateKey;
      };
  };
};
