CREATE MIGRATION m1e2kblnuseyqhsytyp5iwmvevagisoma437tot3j37eom5wqwwpja
    ONTO m1lxit4jjv2aoabw6r3itdief4e3vidimjesq4e7mibz24n53ikwma
{
  CREATE TYPE default::Content EXTENDING base::Timestamp, base::SoftDeleteble {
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
  CREATE TYPE default::Post EXTENDING base::Timestamp {
      CREATE MULTI LINK tags: default::Tag;
      CREATE REQUIRED PROPERTY channel: std::uuid;
      CREATE REQUIRED PROPERTY platform: default::Platform;
      CREATE PROPERTY raw: std::json;
      CREATE REQUIRED PROPERTY url: std::str;
  };
  CREATE SCALAR TYPE default::PublicationStatus EXTENDING enum<Archived, Created, Planed, Published>;
  CREATE TYPE default::Publication EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE LINK content: default::Content;
      CREATE LINK post: default::Post;
      CREATE REQUIRED PROPERTY status: default::PublicationStatus {
          SET default := (default::PublicationStatus.Created);
      };
  };
  CREATE TYPE default::Plan EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY channel: std::uuid;
      CREATE REQUIRED PROPERTY name: std::str;
  };
  ALTER TYPE default::Publication {
      CREATE REQUIRED LINK plan: default::Plan;
  };
  ALTER TYPE default::Plan {
      CREATE MULTI LINK publications := (.<plan[IS default::Publication]);
  };
  CREATE TYPE default::TGStatPost {
      CREATE REQUIRED LINK post: default::Post;
  };
  CREATE TYPE default::PublicationChannelSetting EXTENDING base::Event {
      CREATE REQUIRED PROPERTY verifiable: std::bool {
          SET default := false;
      };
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
