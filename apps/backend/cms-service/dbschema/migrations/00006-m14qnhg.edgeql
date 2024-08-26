CREATE MIGRATION m14qnhgkilyyiw3hl5iln4u5cc777lvrtclepfqrkn2ztct4q552tq
    ONTO m1kofaims25t4cwo22qvyh2kgwwpuox3nvvt2kn2ubz5c73u2rn3xq
{
  ALTER TYPE default::MessageContent {
      CREATE REQUIRED PROPERTY number: std::str {
          SET default := '1';
          CREATE ANNOTATION std::description := 'Order number of message in post';
          CREATE ANNOTATION std::title := 'Number';
      };
  };
};
