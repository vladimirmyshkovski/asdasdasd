CREATE MIGRATION m1m2okfssrtcy24cts7s6zw4cedkxbcwvfdf2gocxey3iy5zfktlya
    ONTO m1eovxmohvkftet4q6yvpm4yazx3lfucu3fvgbc2m26qgibdkpdj6a
{
  ALTER TYPE default::TelegramMessage {
      ALTER PROPERTY tgMessageId {
          RENAME TO tgId;
      };
  };
};
