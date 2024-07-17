CREATE MIGRATION m16uvupon46yqcifunpxyn27iftr663gzghsbm6bln7dpvayvbeuiq
    ONTO m1cykdftxfkf2riotryy26vz6b6lljwotjukzz57z2xypqso3szblq
{
  ALTER TYPE default::Content {
      CREATE REQUIRED PROPERTY versionId: std::str {
          SET default := '1';
      };
  };
  ALTER TYPE default::Plan {
      CREATE REQUIRED PROPERTY endDate: std::datetime {
          SET default := (std::datetime_of_statement());
      };
      CREATE REQUIRED PROPERTY startDate: std::datetime {
          SET default := (std::datetime_of_statement());
      };
  };
  ALTER TYPE default::Post {
      DROP LINK tags;
      DROP PROPERTY channel;
      DROP PROPERTY platform;
      DROP PROPERTY raw;
      DROP PROPERTY url;
  };
  ALTER TYPE default::Publication {
      DROP LINK post;
  };
  DROP TYPE default::TGStatPost;
  DROP TYPE default::Post;
  CREATE TYPE default::PublicationJob EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE LINK publication: default::Publication;
      CREATE REQUIRED PROPERTY endDate: std::datetime;
      CREATE REQUIRED PROPERTY jobId: std::uuid;
      CREATE REQUIRED PROPERTY startDate: std::datetime;
  };
  ALTER TYPE default::Publication {
      CREATE MULTI LINK jobs := (.<publication[IS default::PublicationJob]);
  };
  ALTER TYPE default::Publication {
      CREATE PROPERTY channel: std::uuid;
  };
  ALTER TYPE default::Publication {
      CREATE PROPERTY postId: std::uuid;
  };
};
