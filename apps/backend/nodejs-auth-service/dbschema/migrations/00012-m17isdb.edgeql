CREATE MIGRATION m17isdbuq5tehgxpvzr3c4pqsg6ybgggrbt7ltrers4mvl57obwjja
    ONTO m1e2kblnuseyqhsytyp5iwmvevagisoma437tot3j37eom5wqwwpja
{
  CREATE MODULE cms IF NOT EXISTS;
  CREATE MODULE telegram IF NOT EXISTS;
  CREATE TYPE cms::Plan EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY channel: std::uuid;
      CREATE REQUIRED PROPERTY name: std::str;
  };
  ALTER TYPE default::Publication {
      DROP LINK content;
      DROP LINK post;
      DROP PROPERTY status;
  };
  ALTER TYPE default::Content RENAME TO cms::Content;
  ALTER TYPE default::Language RENAME TO cms::Language;
  ALTER TYPE default::Tag RENAME TO cms::Tag;
  DROP TYPE default::TelegramPost;
  ALTER SCALAR TYPE default::Platform RENAME TO base::Platform;
  ALTER TYPE default::Post RENAME TO cms::Post;
  ALTER SCALAR TYPE default::PublicationStatus RENAME TO cms::PublicationStatus;
  CREATE TYPE cms::Publication EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE REQUIRED LINK plan: cms::Plan;
      CREATE LINK content: cms::Content;
      CREATE LINK post: cms::Post;
      CREATE REQUIRED PROPERTY status: cms::PublicationStatus {
          SET default := (cms::PublicationStatus.Created);
      };
  };
  ALTER TYPE cms::Plan {
      CREATE MULTI LINK publications := (.<plan[IS cms::Publication]);
  };
  ALTER TYPE default::Plan {
      DROP LINK publications;
      DROP PROPERTY channel;
      DROP PROPERTY name;
  };
  DROP TYPE default::Publication;
  DROP TYPE default::Plan;
  ALTER TYPE default::PublicationChannel RENAME TO cms::PublicationChannel;
  ALTER TYPE default::PublicationChannelSetting RENAME TO cms::PublicationChannelSetting;
  ALTER TYPE default::TGStatPost RENAME TO cms::TGStatPost;
  ALTER TYPE default::TelegramApp {
      DROP INDEX ON (.account);
      DROP LINK channels;
      DROP PROPERTY account;
      DROP PROPERTY active;
      DROP PROPERTY apiHash;
      DROP PROPERTY apiId;
      DROP PROPERTY password;
      DROP PROPERTY phone;
      DROP PROPERTY phoneCodeHash;
      DROP PROPERTY sessionString;
  };
  DROP TYPE default::TelegramChannel;
  DROP TYPE default::TelegramApp;
  DROP TYPE default::TelegramBot;
  CREATE TYPE telegram::TelegramApp {
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE INDEX ON (.account);
      CREATE REQUIRED PROPERTY active: std::bool {
          SET default := false;
      };
      CREATE REQUIRED PROPERTY apiHash: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY apiId: std::int64 {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY password: std::str;
      CREATE REQUIRED PROPERTY phone: std::str;
      CREATE REQUIRED PROPERTY phoneCodeHash: std::str;
      CREATE REQUIRED PROPERTY sessionString: std::str;
  };
  CREATE TYPE telegram::TelegramChannel {
      CREATE MULTI LINK apps: telegram::TelegramApp;
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE INDEX ON (.account);
      CREATE REQUIRED PROPERTY username: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.username);
      CREATE REQUIRED PROPERTY accessHash: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY channelId: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY raw: std::json;
      CREATE REQUIRED PROPERTY selected: std::bool {
          SET default := false;
      };
  };
  ALTER TYPE telegram::TelegramApp {
      CREATE MULTI LINK channels := (.<apps[IS telegram::TelegramChannel]);
  };
  CREATE TYPE telegram::TelegramBot {
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE INDEX ON (.account);
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY token: std::str;
  };
  CREATE TYPE telegram::TelegramPost EXTENDING base::Timestamp {
      CREATE REQUIRED PROPERTY channel: std::uuid;
      CREATE INDEX ON (.channel);
      CREATE REQUIRED PROPERTY platform: base::Platform;
      CREATE PROPERTY raw: std::json;
      CREATE REQUIRED PROPERTY url: std::str;
  };
};
