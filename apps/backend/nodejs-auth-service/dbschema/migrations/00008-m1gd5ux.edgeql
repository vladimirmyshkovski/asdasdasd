CREATE MIGRATION m1gd5uxet5bdv5vdheq3vpseyzxip4pjzgdlhdutxb2iqj4mjcf5yq
    ONTO m1rcws5tjpa67v6cracg7t77k43meivy2gzzmn36a7wtvxt573k5yq
{
  ALTER TYPE default::TelegramChannel {
      ALTER PROPERTY accessHash {
          SET TYPE std::str USING (<std::str>.accessHash);
      };
  };
};
