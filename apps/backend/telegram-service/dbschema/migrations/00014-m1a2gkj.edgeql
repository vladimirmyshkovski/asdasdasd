CREATE MIGRATION m1a2gkjgnnfvzvuclquncowxjasq6ppkhfe2rhwvv7jdghhhzvhfeq
    ONTO m1qdhl3gq2jjmohbiq3ap67xf2kpjtjdfh3xet3lovoqt2h7zbzbxq
{
  ALTER TYPE default::TelegramChannel {
      CREATE INDEX ON (.app);
  };
  ALTER TYPE default::TelegramPost {
      DROP PROPERTY channel;
  };
  ALTER TYPE default::TelegramPost {
      CREATE REQUIRED LINK channel: default::TelegramChannel {
          SET REQUIRED USING (<default::TelegramChannel>{});
      };
  };
};
