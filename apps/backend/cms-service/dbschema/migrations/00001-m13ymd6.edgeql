CREATE MIGRATION m13ymd6avkelhubj4qmtiqa3zu736rilhy7xshvlcj56mlzkzrptka
    ONTO initial
{
  CREATE MODULE base IF NOT EXISTS;
  CREATE ABSTRACT TYPE base::Currency {
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY symbol: std::str;
  };
  CREATE ABSTRACT TYPE base::Amount {
      CREATE REQUIRED LINK currency: base::Currency;
      CREATE REQUIRED PROPERTY value: std::str;
  };
  CREATE ABSTRACT TYPE base::Timestamp {
      CREATE REQUIRED PROPERTY createdAt: std::datetime {
          SET default := (SELECT
              std::datetime_current()
          );
      };
      CREATE REQUIRED PROPERTY updatedAt: std::datetime {
          SET default := (SELECT
              std::datetime_current()
          );
      };
  };
  CREATE ABSTRACT TYPE base::Creator EXTENDING base::Timestamp {
      CREATE REQUIRED PROPERTY creator: std::uuid;
  };
  CREATE ABSTRACT TYPE base::Owner EXTENDING base::Creator {
      CREATE REQUIRED PROPERTY owner: std::uuid;
  };
  CREATE ABSTRACT TYPE base::Enabled {
      CREATE REQUIRED PROPERTY enabled: std::bool {
          SET default := false;
      };
  };
  CREATE ABSTRACT TYPE base::Event {
      CREATE REQUIRED PROPERTY endAt: std::datetime;
      CREATE REQUIRED PROPERTY startAt: std::datetime;
      CREATE CONSTRAINT std::expression ON ((.startAt < .endAt));
  };
  CREATE ABSTRACT TYPE base::TimestampEvent EXTENDING base::Timestamp, base::Event;
  CREATE TYPE default::Plan EXTENDING base::Timestamp, base::Event {
      CREATE REQUIRED PROPERTY channel: std::uuid;
      CREATE REQUIRED PROPERTY name: std::str;
  };
  CREATE TYPE default::PublicationChannelSetting EXTENDING base::Event {
      CREATE REQUIRED PROPERTY verifiable: std::bool {
          SET default := false;
      };
  };
  CREATE TYPE default::Content EXTENDING base::Timestamp {
      CREATE REQUIRED PROPERTY raw: std::json;
  };
  CREATE ABSTRACT TYPE default::Language {
      CREATE REQUIRED PROPERTY name: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY slug: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
  };
  CREATE TYPE default::Tag {
      CREATE REQUIRED LINK language: default::Language;
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY slug: std::str;
  };
  CREATE SCALAR TYPE default::Platform EXTENDING enum<Telegram>;
  CREATE TYPE default::Post EXTENDING base::Timestamp {
      CREATE LINK content: default::Content;
      CREATE MULTI LINK tags: default::Tag;
      CREATE REQUIRED PROPERTY channel: std::uuid;
      CREATE REQUIRED PROPERTY platform: default::Platform;
      CREATE REQUIRED PROPERTY url: std::str;
  };
  CREATE SCALAR TYPE default::PublicationStatus EXTENDING enum<Archived, Created, Planed, Published>;
  CREATE TYPE default::Publication EXTENDING base::Timestamp {
      CREATE REQUIRED LINK plan: default::Plan;
      CREATE REQUIRED LINK post: default::Post;
      CREATE REQUIRED PROPERTY endAt: std::datetime;
      CREATE REQUIRED PROPERTY startAt: std::datetime;
      CREATE CONSTRAINT std::expression ON ((.startAt < .endAt));
      CREATE REQUIRED PROPERTY status: default::PublicationStatus {
          SET default := (default::PublicationStatus.Created);
      };
  };
  CREATE ABSTRACT TYPE base::Verified {
      CREATE REQUIRED PROPERTY verified: std::bool {
          SET default := false;
      };
  };
  ALTER TYPE default::Plan {
      CREATE MULTI LINK publications := (.<plan[IS default::Publication]);
  };
  ALTER TYPE default::Post {
      CREATE MULTI LINK publications := (.<post[IS default::Publication]);
  };
  CREATE TYPE default::TGStatPost {
      CREATE REQUIRED LINK post: default::Post;
  };
  CREATE TYPE default::PublicationChannel {
      CREATE MULTI LINK settings: default::PublicationChannelSetting {
          ON TARGET DELETE ALLOW;
      };
      CREATE MULTI LINK tags: default::Tag {
          ON TARGET DELETE ALLOW;
      };
      CREATE REQUIRED PROPERTY channel: std::uuid;
  };
};
