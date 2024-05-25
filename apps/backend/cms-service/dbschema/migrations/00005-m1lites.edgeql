CREATE MIGRATION m1litestiwkneo3cbrnzc4i5lgzqppwvvk6evl5gllvfhsiwrljsbq
    ONTO m15znfyzdvrb2tcsf6xcxfvyleb6xv3pvcjwgeeolect7wzdacn6sq
{
  ALTER TYPE base::Language RENAME TO default::Language;
  CREATE TYPE default::Plan EXTENDING base::Timestamp, base::Event {
      CREATE REQUIRED PROPERTY channel: std::uuid;
      CREATE REQUIRED PROPERTY name: std::str;
  };
  CREATE TYPE default::Tag {
      CREATE REQUIRED LINK language: default::Language;
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY slug: std::str;
  };
  CREATE SCALAR TYPE default::Platform EXTENDING enum<Telegram>;
  CREATE TYPE default::Post EXTENDING base::Timestamp {
      CREATE MULTI LINK tags: default::Tag;
      CREATE REQUIRED PROPERTY channel: std::uuid;
      CREATE REQUIRED PROPERTY platform: default::Platform;
      CREATE PROPERTY raw: std::json;
      CREATE REQUIRED PROPERTY url: std::str;
  };
  CREATE SCALAR TYPE default::PublicationStatus EXTENDING enum<Archived, Created, Planed, Published>;
  CREATE TYPE default::Publication EXTENDING base::Timestamp, base::Event {
      CREATE REQUIRED LINK plan: default::Plan;
      CREATE LINK post: default::Post;
      CREATE LINK content: default::Content;
      CREATE REQUIRED PROPERTY status: default::PublicationStatus {
          SET default := (default::PublicationStatus.Created);
      };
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
