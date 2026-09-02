CREATE MIGRATION m1orgidc7xdnaobu36bxazzmi7idrydpdrdmxxdowfgc3ye5oufolqa
    ONTO m1zs2lic7xdnaobu36bxazzmi7idrydpdrdmxxdowfgc3ye5oufolq
{
  ALTER TYPE default::TelegramPost {
      CREATE PROPERTY organizationId: std::uuid;
      CREATE INDEX ON (.organizationId);
  };

  ALTER TYPE default::TelegramMessage {
      CREATE PROPERTY organizationId: std::uuid;
      CREATE INDEX ON (.organizationId);
  };

  # Backfill TelegramPost.organizationId from channel.app.organizationId.
  # channel.app is required on TelegramPost, so every existing row has a path.
  UPDATE default::TelegramPost
  FILTER NOT EXISTS .organizationId
  SET {
      organizationId := .channel.app.organizationId
  };

  # Backfill TelegramMessage.organizationId from post.channel.app.organizationId.
  # post.channel is required on TelegramMessage, so every existing row has a path.
  UPDATE default::TelegramMessage
  FILTER NOT EXISTS .organizationId
  SET {
      organizationId := .post.channel.app.organizationId
  };
};