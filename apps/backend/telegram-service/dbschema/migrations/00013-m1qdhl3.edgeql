CREATE MIGRATION m1qdhl3gq2jjmohbiq3ap67xf2kpjtjdfh3xet3lovoqt2h7zbzbxq
    ONTO m1htem65pqp3iszjaorujl47et4qqpv2fuva5q2yg4rtfdio3hdmlq
{
  ALTER TYPE default::TelegramApp {
      ALTER LINK channels {
          USING (.<app[IS default::TelegramChannel]);
      };
  };
  ALTER TYPE default::TelegramChannel {
      DROP LINK apps;
  };
};
