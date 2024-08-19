CREATE MIGRATION m1wyiyuddiyz2xpvwxq62uuonzjrsb6qlmugk36ecadiktmz3qre2a
    ONTO m17l6qcd5ynvqfestuhmqajwuuh3vmfwctfaxxxtigxl3p2p7qygqa
{
  CREATE TYPE default::MessageContent EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE PROPERTY text: std::str {
          CREATE ANNOTATION std::description := 'Message text or file caption';
          CREATE ANNOTATION std::title := 'Text (String)';
      };
      CREATE PROPERTY url: std::str {
          CREATE ANNOTATION std::description := 'URL to file in remote file storage';
          CREATE ANNOTATION std::title := 'File URL (String)';
      };
  };
  ALTER TYPE default::PublicationActionOrderExecution {
      CREATE REQUIRED LINK price: base::Amount {
          SET REQUIRED USING (<base::Amount>{});
      };
  };
};
