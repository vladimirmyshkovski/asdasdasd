CREATE MIGRATION m15bhncvxesvp7zxrsqvtfgyoxrfaq3egsdccaji4ow37667zftutq
    ONTO m1zmiwsl5j73doadoooqb26hrfeoxfkbmfswsgzdp3kg2rqoykrmhq
{
  ALTER TYPE default::PublicationActionOrder {
      CREATE PROPERTY processedExecutionsAmount := ((.processedExecutionsCount * .price.value));
  };
};
