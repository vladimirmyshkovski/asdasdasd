CREATE MIGRATION m1qfakjqqfx4736vv3bnbeael3snbab7w4mimhfbiyzrozxjspbcea
    ONTO m1wyiyuddiyz2xpvwxq62uuonzjrsb6qlmugk36ecadiktmz3qre2a
{
  ALTER TYPE default::MessageContent {
      CREATE REQUIRED PROPERTY contentId: std::uuid {
          SET REQUIRED USING (<std::uuid>{});
          CREATE ANNOTATION std::description := 'Id of content of post which consist this message';
          CREATE ANNOTATION std::title := 'Content Id';
      };
  };
};
