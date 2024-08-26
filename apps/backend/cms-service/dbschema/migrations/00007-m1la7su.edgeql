CREATE MIGRATION m1la7suslxv5uhvfunjtkwi53rpjqicpxsz5yqbebrmsftpd2v4gjq
    ONTO m14qnhgkilyyiw3hl5iln4u5cc777lvrtclepfqrkn2ztct4q552tq
{
  ALTER TYPE default::MessageContent {
      DROP PROPERTY number;
  };
  ALTER TYPE default::MessageContent {
      CREATE PROPERTY prev: std::uuid {
          CREATE ANNOTATION std::description := 'Previous version of this messageContent';
          CREATE ANNOTATION std::title := 'Previous messageContent';
      };
  };
};
