CREATE MIGRATION m1ujsw26sqbdkmiqfr3un3vltfbfn4hk2kkgzxpasjd7deghs5plbq
    ONTO m1q7xeesfqxbx6sz7sakkfd4sqeeea5dvf7x4ue2ikova6qyynp7ra
{
  ALTER TYPE default::MessageContent {
      CREATE REQUIRED LINK content: default::Content {
          SET REQUIRED USING (<default::Content>{});
          CREATE ANNOTATION std::description := 'Content of post which consist this message';
          CREATE ANNOTATION std::title := 'Content';
      };
      DROP PROPERTY contentId;
  };
};
