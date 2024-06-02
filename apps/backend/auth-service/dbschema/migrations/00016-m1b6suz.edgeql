CREATE MIGRATION m1b6suz5y6bvodlsspn3cvahau2e2isyhj7y4acpstg5gqsxg7vjmq
    ONTO m1o5zeirngolodqexepzyckdet3okx2kqojyqueuohmqxrcbz7npka
{
  DROP GLOBAL auth::current_user;
  ALTER TYPE auth::User RENAME TO auth::Account;
  CREATE GLOBAL auth::current_account := (std::assert_single((SELECT
      auth::Account
  FILTER
      (.identity = GLOBAL ext::auth::ClientTokenIdentity)
  )));
  ALTER TYPE base::SoftDeleteble {
      DROP ACCESS POLICY hide_deleted;
      DROP ACCESS POLICY allow_all;
      DROP PROPERTY deletedAt;
  };
  ALTER TYPE cms::Plan {
      DROP LINK publications;
      DROP PROPERTY channel;
      DROP PROPERTY name;
  };
  DROP GLOBAL base::enableSoftDeliting;
  DROP TYPE base::Amount;
  ALTER TYPE base::Timestamp {
      DROP PROPERTY createdAt;
      DROP PROPERTY updatedAt;
  };
  ALTER TYPE base::Creator {
      DROP PROPERTY creator;
  };
  DROP TYPE base::Owner;
  DROP TYPE base::Creator;
  DROP TYPE base::Currency;
  DROP TYPE base::Enabled;
  ALTER TYPE base::Event {
      DROP CONSTRAINT std::expression ON ((.startAt < .endAt));
      DROP PROPERTY endAt;
      DROP PROPERTY startAt;
  };
  DROP TYPE base::TimestampEvent;
  ALTER TYPE base::SoftDeleteble {
      DROP PROPERTY isDeleted;
  };
  DROP TYPE cms::Publication;
  DROP TYPE cms::Plan;
  ALTER TYPE cms::PublicationChannelSetting {
      DROP PROPERTY verifiable;
  };
  DROP TYPE cms::PublicationChannel;
  DROP TYPE cms::PublicationChannelSetting;
  DROP TYPE base::Event;
  DROP TYPE cms::Content;
  DROP TYPE base::SoftDeleteble;
  ALTER TYPE cms::Post {
      DROP LINK tags;
      DROP PROPERTY channel;
      DROP PROPERTY platform;
      DROP PROPERTY raw;
      DROP PROPERTY url;
  };
  DROP TYPE cms::TGStatPost;
  DROP TYPE cms::Post;
  DROP TYPE telegram::TelegramPost;
  DROP TYPE base::Timestamp;
  DROP TYPE base::Verified;
  ALTER TYPE cms::Language {
      DROP PROPERTY name;
      DROP PROPERTY slug;
  };
  DROP TYPE cms::Tag;
  DROP TYPE cms::Language;
  ALTER TYPE telegram::TelegramApp {
      DROP INDEX ON (.account);
      DROP LINK channels;
      DROP PROPERTY account;
      DROP PROPERTY active;
      DROP PROPERTY apiHash;
      DROP PROPERTY apiId;
      DROP PROPERTY password;
      DROP PROPERTY phone;
      DROP PROPERTY phoneCodeHash;
      DROP PROPERTY sessionString;
  };
  DROP TYPE telegram::TelegramChannel;
  DROP TYPE telegram::TelegramApp;
  DROP TYPE telegram::TelegramBot;
  DROP SCALAR TYPE base::Platform;
  DROP SCALAR TYPE cms::PublicationStatus;
  DROP MODULE telegram;
  DROP MODULE cms;
  DROP MODULE base;
};
