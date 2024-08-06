CREATE MIGRATION m1tt2e6khg2evmhcx25n3egchce4qiwv5lfkflyww2uuo74plsj44a
    ONTO initial
{
  CREATE MODULE base IF NOT EXISTS;
  CREATE REQUIRED GLOBAL base::enableSoftDeliting -> std::bool {
      SET default := true;
  };
  CREATE ABSTRACT TYPE base::SoftDeleteble {
      CREATE REQUIRED PROPERTY isDeleted: std::bool {
          SET default := false;
      };
      CREATE ACCESS POLICY hide_deleted
          DENY ALL USING ((.isDeleted AND GLOBAL base::enableSoftDeliting));
      CREATE PROPERTY deletedAt: std::datetime {
          CREATE REWRITE
              UPDATE 
              USING ((std::datetime_of_statement() IF (__subject__.isDeleted = true) ELSE <std::datetime>{}));
      };
      CREATE ACCESS POLICY allow_all
          ALLOW ALL ;
  };
  CREATE ABSTRACT TYPE base::Timestamp {
      CREATE REQUIRED PROPERTY createdAt: std::datetime {
          SET default := (std::datetime_of_statement());
          SET readonly := true;
      };
      CREATE REQUIRED PROPERTY updatedAt: std::datetime {
          SET default := (std::datetime_of_statement());
          CREATE REWRITE
              UPDATE 
              USING (std::datetime_of_statement());
      };
  };
  CREATE TYPE default::Content EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY raw: std::json;
      CREATE REQUIRED PROPERTY versionId: std::str {
          SET default := '1';
      };
  };
  CREATE ABSTRACT TYPE base::Event {
      CREATE REQUIRED PROPERTY endAt: std::datetime;
      CREATE REQUIRED PROPERTY startAt: std::datetime;
      CREATE CONSTRAINT std::expression ON ((.startAt < .endAt));
  };
  CREATE TYPE default::Plan EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY channelId: std::uuid;
      CREATE REQUIRED PROPERTY name: std::str;
  };
  CREATE SCALAR TYPE default::PublicationStatus EXTENDING enum<Archived, Created, Planed, Published>;
  CREATE TYPE default::Publication EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE LINK content: default::Content;
      CREATE REQUIRED LINK plan: default::Plan;
      CREATE PROPERTY channelId: std::uuid;
      CREATE PROPERTY postId: std::uuid;
      CREATE REQUIRED PROPERTY status: default::PublicationStatus {
          SET default := (default::PublicationStatus.Created);
      };
  };
  CREATE TYPE default::PublicationJob EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE LINK publication: default::Publication;
      CREATE REQUIRED PROPERTY jobId: std::str;
  };
  CREATE ABSTRACT TYPE base::Currency {
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY symbol: std::str;
  };
  CREATE ABSTRACT TYPE base::Amount {
      CREATE REQUIRED LINK currency: base::Currency;
      CREATE REQUIRED PROPERTY value: std::str;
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
  CREATE ABSTRACT TYPE base::TimestampEvent EXTENDING base::Timestamp, base::Event;
  CREATE TYPE default::PublicationChannelSetting EXTENDING base::Event {
      CREATE REQUIRED PROPERTY verifiable: std::bool {
          SET default := false;
      };
  };
  CREATE ABSTRACT TYPE base::Verified {
      CREATE REQUIRED PROPERTY verified: std::bool {
          SET default := false;
      };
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
  ALTER TYPE default::Plan {
      CREATE MULTI LINK publications := (.<plan[IS default::Publication]);
  };
  ALTER TYPE default::Publication {
      CREATE MULTI LINK jobs := (.<publication[IS default::PublicationJob]);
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
  CREATE SCALAR TYPE default::Platform EXTENDING enum<Telegram>;
};
