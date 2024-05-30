CREATE MIGRATION m1nakt52njdg7fvb3bnyc5vp3gwn6jqhreqttcggxdctj6cuewl7iq
    ONTO m1n2qh7mqgfoqq64aqkfp5dkgk4vgpeekpud4x7c3iuhivrmyrmflq
{
  ALTER TYPE default::TelegramChannel {
      ALTER PROPERTY accessHash {
          SET TYPE std::int64 USING (<std::int64>.accessHash);
      };
  };
};
