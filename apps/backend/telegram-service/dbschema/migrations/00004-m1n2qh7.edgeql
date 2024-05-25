CREATE MIGRATION m1n2qh7mqgfoqq64aqkfp5dkgk4vgpeekpud4x7c3iuhivrmyrmflq
    ONTO m1uwg3qaimjtnkv6tsdulxwnkbgruothk2mlghcre74gvwerousyiq
{
  ALTER TYPE default::TelegramChannel {
      CREATE REQUIRED PROPERTY accessHash: std::str {
          SET REQUIRED USING (<std::str>{});
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY channelId: std::int64 {
          SET REQUIRED USING (<std::int64>{});
          CREATE CONSTRAINT std::exclusive;
      };
  };
};
