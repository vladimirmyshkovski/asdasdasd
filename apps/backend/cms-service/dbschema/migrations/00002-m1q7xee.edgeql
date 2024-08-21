CREATE MIGRATION m1q7xeesfqxbx6sz7sakkfd4sqeeea5dvf7x4ue2ikova6qyynp7ra
    ONTO m1mwccy5kofxotloyj3ilb4fswqfdsz63lkqf4axbaqpu4lhgup4ia
{
  CREATE TYPE default::MessageContent EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY contentId: std::uuid {
          CREATE ANNOTATION std::description := 'Id of content of post which consist this message';
          CREATE ANNOTATION std::title := 'Content Id';
      };
      CREATE PROPERTY text: std::str {
          CREATE ANNOTATION std::description := 'Message text or file caption';
          CREATE ANNOTATION std::title := 'Text (String)';
      };
      CREATE PROPERTY url: std::str {
          CREATE ANNOTATION std::description := 'URL to file in remote file storage';
          CREATE ANNOTATION std::title := 'File URL (String)';
      };
  };
};
