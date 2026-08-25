CREATE MIGRATION m1zs2lic7xdnaobu36bxazzmi7idrydpdrdmxxdowfgc3ye5oufolq
    ONTO m1mgvfvhh3j5ig3eolnph6biwsa6fw55dsfuatjkjibjffc5kzij2q
{
  CREATE SCALAR TYPE default::AuditAction EXTENDING enum<TelegramAppCreate, TelegramAppDelete, TelegramAppSignIn, TelegramBotCreate, TelegramBotDelete, TelegramChannelCreate, TelegramChannelDelete, TelegramPostCreate, TelegramPostDelete, TelegramMessageSend>;
  CREATE TYPE default::AuditLogEntry {
      CREATE LINK telegramApp: default::TelegramApp {
          ON TARGET DELETE ALLOW;
      };
      CREATE INDEX ON (.telegramApp);
      CREATE REQUIRED PROPERTY action: default::AuditAction;
      CREATE INDEX ON (.action);
      CREATE REQUIRED PROPERTY createdAt: std::datetime {
          SET default := (std::datetime_current());
      };
      CREATE INDEX ON (.createdAt);
      CREATE LINK telegramChannel: default::TelegramChannel {
          ON TARGET DELETE ALLOW;
      };
      CREATE INDEX ON (.telegramChannel);
      CREATE PROPERTY actorId: std::str {
          CREATE CONSTRAINT std::max_len_value(128);
      };
      CREATE PROPERTY actorPlatform: std::str {
          CREATE CONSTRAINT std::max_len_value(32);
      };
      CREATE PROPERTY metadata: std::json;
      CREATE REQUIRED PROPERTY resourceId: std::uuid;
      CREATE REQUIRED PROPERTY resourceType: std::str {
          CREATE CONSTRAINT std::max_len_value(64);
      };
  };
};
