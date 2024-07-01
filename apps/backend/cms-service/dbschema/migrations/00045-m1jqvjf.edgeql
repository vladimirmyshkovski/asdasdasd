CREATE MIGRATION m1jqvjfgn6plotjqhntfiwcdg6eoneqkcscijqq67x7l6atue4gffa
    ONTO m1cykdftxfkf2riotryy26vz6b6lljwotjukzz57z2xypqso3szblq
{
  ALTER TYPE default::Content {
      CREATE REQUIRED PROPERTY versionId: std::str {
          SET default := '1';
      };
  };
  ALTER TYPE default::Plan {
      CREATE REQUIRED PROPERTY endDate: std::datetime {
          SET REQUIRED USING (<std::datetime>{});
      };
      CREATE REQUIRED PROPERTY startDate: std::datetime {
          SET REQUIRED USING (<std::datetime>{});
      };
  };
  ALTER TYPE default::Post {
      CREATE REQUIRED LINK publication: default::Publication {
          SET REQUIRED USING (<default::Publication>{});
      };
  };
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
      DROP LINK post;
      CREATE PROPERTY channel: std::uuid;
  };
  ALTER TYPE default::Publication {
      CREATE PROPERTY post: std::uuid;
  };
  DROP TYPE default::TGStatPost;
};
