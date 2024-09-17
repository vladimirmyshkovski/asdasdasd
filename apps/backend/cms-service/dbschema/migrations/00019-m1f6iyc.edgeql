CREATE MIGRATION m1f6iycjicqmaqviaatcxzndrpdhzbcf7gxct3wparoeuz3xq2wxvq
    ONTO m15bhncvxesvp7zxrsqvtfgyoxrfaq3egsdccaji4ow37667zftutq
{
  ALTER TYPE default::PublicationActionOrder {
      DROP PROPERTY processedExecutionsAmount;
  };
  ALTER TYPE default::PublicationActionOrder {
      DROP LINK price;
  };
  ALTER TYPE default::PublicationActionOrder {
      CREATE PROPERTY amountId: std::uuid;
  };
  ALTER TYPE default::PublicationActionOrderCurrency {
      DROP INDEX ON (.name);
      DROP INDEX ON (.symbol);
      DROP PROPERTY name;
      DROP PROPERTY symbol;
  };
  DROP TYPE default::PublicationActionOrderPrice;
  DROP TYPE default::PublicationActionOrderCurrency;
};
