CREATE MIGRATION m13ygbjb7go7dpmf4w3nxdp36mv77xihjjxflykd3ywvccbapvxeyq
    ONTO m17jpdgc4k2x3jr32hew73tgmypdd7njz2shwofkhzcztkts6g26rq
{
  ALTER TYPE default::TelegramChannel {
      ALTER PROPERTY account {
          USING (.app.account);
      };
  };
};
