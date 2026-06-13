CREATE MIGRATION m1hy5pscjec2lwetdrz3b2deygvff2kpzd7me7i3gemmnibpqsuiwq
    ONTO m1m2okfssrtcy24cts7s6zw4cedkxbcwvfdf2gocxey3iy5zfktlya
{
  ALTER TYPE default::TelegramChannel {
      DROP INDEX ON (.account);
  };
  ALTER TYPE default::TelegramChannel {
      CREATE INDEX ON (.channelId);
  };
  ALTER TYPE default::TelegramChannel {
      DROP PROPERTY account;
  };
  ALTER TYPE default::TelegramChannel {
      CREATE LINK account := (SELECT
          default::TelegramApp
      FILTER
          (.id = default::TelegramChannel.app.id)
      );
  };
  ALTER TYPE default::TelegramMessage {
      CREATE INDEX ON (.messageContentId);
      CREATE INDEX ON (.tgId);
      CREATE INDEX ON (.post);
  };
  ALTER TYPE default::TelegramPost {
      CREATE INDEX ON (.channel);
      CREATE INDEX ON (.platform);
      CREATE INDEX ON (.url);
      CREATE INDEX ON (.raw);
      CREATE INDEX ON (.groupedId);
  };
};
