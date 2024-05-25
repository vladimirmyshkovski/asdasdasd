CREATE MIGRATION m15znfyzdvrb2tcsf6xcxfvyleb6xv3pvcjwgeeolect7wzdacn6sq
    ONTO m1o74i6i3r2qfxjvqz4bodcpcom67ot4czqxpbjgilz4hw6zw6nyxa
{
  ALTER TYPE base::Timestamp {
      ALTER PROPERTY createdAt {
          SET default := (std::datetime_of_statement());
          SET readonly := true;
      };
      ALTER PROPERTY updatedAt {
          SET default := (std::datetime_of_statement());
          CREATE REWRITE
              UPDATE 
              USING (std::datetime_of_statement());
      };
  };
  ALTER TYPE default::Tag {
      DROP LINK language;
      DROP PROPERTY name;
      DROP PROPERTY slug;
  };
  ALTER TYPE default::Language RENAME TO base::Language;
  ALTER TYPE default::Plan {
      DROP LINK publications;
      DROP PROPERTY channel;
      DROP PROPERTY name;
  };
  DROP TYPE default::Publication;
  DROP TYPE default::Plan;
  ALTER TYPE default::Post {
      DROP LINK tags;
      DROP PROPERTY channel;
      DROP PROPERTY platform;
      DROP PROPERTY raw;
      DROP PROPERTY url;
  };
  DROP TYPE default::TGStatPost;
  DROP TYPE default::Post;
  DROP TYPE default::PublicationChannel;
  DROP TYPE default::PublicationChannelSetting;
  DROP TYPE default::Tag;
  DROP SCALAR TYPE default::Platform;
  DROP SCALAR TYPE default::PublicationStatus;
};
