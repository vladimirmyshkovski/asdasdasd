CREATE MIGRATION m1k5quatbahhudo4wvr4lyvivym2m2gyww4urj2lezmtio7kk5xqaq
    ONTO m1icqqf4g6ris2tyh7exovssvqmvnubv4k2jztmvz7324b7ncoiima
{
  CREATE TYPE default::Channel {
      CREATE ANNOTATION std::description := 'A platform-specific channel identified by platform type and channel ID';
      CREATE ANNOTATION std::title := 'Channel';
      CREATE REQUIRED PROPERTY channelId: std::uuid;
      CREATE REQUIRED PROPERTY platform: default::Platform;
      CREATE CONSTRAINT std::exclusive ON ((.platform, .channelId));
  };
};
