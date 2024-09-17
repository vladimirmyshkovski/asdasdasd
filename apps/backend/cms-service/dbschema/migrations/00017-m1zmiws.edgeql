CREATE MIGRATION m1zmiwsl5j73doadoooqb26hrfeoxfkbmfswsgzdp3kg2rqoykrmhq
    ONTO m1xjw5axrtytemsys4oyglccw2ai2cu77xanls4x6fywhmoiudutga
{
  ALTER TYPE default::PublicationActionOrder {
      CREATE LINK price: default::PublicationActionOrderPrice;
  };
};
