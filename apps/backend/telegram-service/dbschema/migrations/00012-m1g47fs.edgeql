CREATE MIGRATION m1g47fsmncq7yenwijwklh4vizbp2364t75mvkvqrbw7cpyn2nvioa
    ONTO m13ygbjb7go7dpmf4w3nxdp36mv77xihjjxflykd3ywvccbapvxeyq
{
  ALTER TYPE default::TelegramPost {
      CREATE MULTI LINK messages := (.<post[IS default::TelegramMessage]);
  };
};
