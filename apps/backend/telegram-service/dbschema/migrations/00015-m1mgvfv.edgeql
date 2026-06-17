CREATE MIGRATION m1mgvfvhh3j5ig3eolnph6biwsa6fw55dsfuatjkjibjffc5kzij2q
    ONTO m1lp6rggyh5i6bmq4g7jy3o7jhdeipelsptc2lbdb5twso2fbygbsa
{
  ALTER TYPE default::TelegramApp {
      DROP INDEX ON (.account);
  };
  ALTER TYPE default::TelegramApp {
      ALTER PROPERTY account {
          RENAME TO organizationId;
      };
  };
  ALTER TYPE default::TelegramApp {
      CREATE INDEX ON (.organizationId);
  };
  ALTER TYPE default::TelegramBot {
      DROP INDEX ON (.account);
  };
  ALTER TYPE default::TelegramBot {
      ALTER PROPERTY account {
          RENAME TO organizationId;
      };
  };
  ALTER TYPE default::TelegramBot {
      CREATE INDEX ON (.organizationId);
  };
  ALTER TYPE default::TelegramChannel {
      ALTER PROPERTY account {
          RENAME TO organizationId;
      };
  };
};
