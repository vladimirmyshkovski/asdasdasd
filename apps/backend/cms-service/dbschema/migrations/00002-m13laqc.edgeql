CREATE MIGRATION m13laqc7g2ht7gfov7exvtqrhcd62cmyhvhephr6xxepgmqrxggdyq
    ONTO m1tt2e6khg2evmhcx25n3egchce4qiwv5lfkflyww2uuo74plsj44a
{
  ALTER TYPE base::Timestamp {
      ALTER PROPERTY createdAt {
          CREATE ANNOTATION std::title := 'Created at';
      };
  };
  ALTER TYPE default::Content {
      ALTER PROPERTY versionId {
          CREATE ANNOTATION std::description := 'Version Identifier of content.';
          CREATE ANNOTATION std::title := 'Version Id';
      };
  };
};
