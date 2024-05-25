CREATE MIGRATION m1o74i6i3r2qfxjvqz4bodcpcom67ot4czqxpbjgilz4hw6zw6nyxa
    ONTO m1coubuej2qc23wtxif3hidpsh3x2wm34ffbkkzf5nwn2juyjhjlqq
{
  ALTER TYPE default::Post {
      DROP LINK content;
  };
  ALTER TYPE default::Post {
      DROP LINK publications;
  };
  ALTER TYPE default::Post {
      CREATE PROPERTY raw: std::json;
  };
  ALTER TYPE default::Publication {
      CREATE LINK content: default::Content;
      ALTER LINK post {
          RESET OPTIONALITY;
      };
  };
};
