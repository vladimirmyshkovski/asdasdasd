CREATE MIGRATION m1htem65pqp3iszjaorujl47et4qqpv2fuva5q2yg4rtfdio3hdmlq
    ONTO m1b2ulslmxp2lr25c7zhwdtwajps5bm3jrmwmuitxe4cz33ydgns6q
{
  ALTER TYPE default::TelegramChannel {
      CREATE REQUIRED LINK app: default::TelegramApp {
          SET REQUIRED USING (<default::TelegramApp>{});
      };
  };
  ALTER TYPE default::TelegramPost {
      DROP INDEX ON (.channel);
  };
};
