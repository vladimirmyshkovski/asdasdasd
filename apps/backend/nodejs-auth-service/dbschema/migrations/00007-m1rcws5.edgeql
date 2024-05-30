CREATE MIGRATION m1rcws5tjpa67v6cracg7t77k43meivy2gzzmn36a7wtvxt573k5yq
    ONTO m1npb7s7bsih7zc54mftundccdssobfvepqyk56l4o6tdxtcoaa5va
{
  ALTER TYPE default::TelegramChannel {
      ALTER PROPERTY accessHash {
          SET TYPE std::int64 USING (<std::int64>.accessHash);
      };
      ALTER PROPERTY channelId {
          SET TYPE std::int64 USING (<std::int64>.channelId);
      };
  };
};
