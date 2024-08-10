CREATE MIGRATION m1ywg6atjr5mlefhhu5xi7uwvlrh5evpbc3dffsuzgo73to5rpdr6a
    ONTO m13laqc7g2ht7gfov7exvtqrhcd62cmyhvhephr6xxepgmqrxggdyq
{
  ALTER TYPE base::Amount {
      CREATE INDEX ON (.currency);
      CREATE INDEX ON (.value);
  };
  ALTER TYPE base::Timestamp {
      CREATE INDEX ON (.createdAt);
      CREATE INDEX ON (.updatedAt);
  };
  ALTER TYPE base::Creator {
      CREATE INDEX ON (.creator);
  };
  ALTER TYPE base::Owner {
      CREATE INDEX ON (.owner);
  };
  ALTER TYPE base::Currency {
      CREATE INDEX ON (.name);
      CREATE INDEX ON (.symbol);
  };
  ALTER TYPE base::Event {
      CREATE INDEX ON (.startAt);
      CREATE INDEX ON (.endAt);
  };
  ALTER TYPE base::SoftDeleteble {
      CREATE INDEX ON (.isDeleted);
      CREATE INDEX ON (.deletedAt);
  };
  ALTER TYPE default::Content {
      CREATE INDEX ON (.versionId);
      CREATE INDEX ON (.raw);
  };
  ALTER TYPE default::Plan {
      CREATE INDEX ON (.name);
      CREATE INDEX ON (.channelId);
  };
  ALTER TYPE default::Publication {
      CREATE INDEX ON (.content);
      CREATE INDEX ON (.plan);
      CREATE INDEX ON (.status);
      CREATE INDEX ON (.postId);
      CREATE INDEX ON (.channelId);
  };
  ALTER TYPE default::PublicationJob {
      CREATE INDEX ON (.publication);
      CREATE INDEX ON (.jobId);
  };
  ALTER TYPE default::Tag {
      CREATE INDEX ON (.name);
      CREATE INDEX ON (.language);
      CREATE INDEX ON (.slug);
  };
};
