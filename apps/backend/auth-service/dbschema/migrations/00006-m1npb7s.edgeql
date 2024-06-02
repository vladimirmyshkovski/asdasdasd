CREATE MIGRATION m1npb7s7bsih7zc54mftundccdssobfvepqyk56l4o6tdxtcoaa5va
    ONTO m1nakt52njdg7fvb3bnyc5vp3gwn6jqhreqttcggxdctj6cuewl7iq
{
  ALTER TYPE default::TelegramChannel {
      ALTER PROPERTY accessHash {
          SET TYPE std::bigint;
      };
      ALTER PROPERTY channelId {
          SET TYPE std::bigint;
      };
  };
};
