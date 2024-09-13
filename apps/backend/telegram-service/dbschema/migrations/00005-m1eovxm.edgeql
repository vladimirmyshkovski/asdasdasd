CREATE MIGRATION m1eovxmohvkftet4q6yvpm4yazx3lfucu3fvgbc2m26qgibdkpdj6a
    ONTO m1unou2tqgfzzmrhp6n65vqy4oodad7mzpj4icyca4jhk3vgtu7xpq
{
  CREATE TYPE default::TelegramMessage EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE REQUIRED LINK post: default::TelegramPost;
      CREATE REQUIRED PROPERTY messageContentId: std::uuid;
      CREATE REQUIRED PROPERTY tgMessageId: std::str;
  };
  ALTER TYPE default::TelegramPost {
      CREATE PROPERTY groupedId: std::str;
  };
};
