CREATE MIGRATION m1nfqp7jgfmt5effsmyfh4jebz27v2ilduvzqobrgr5qef5g6zfgcq
    ONTO m1octq3rpnrlym6xid6gmveahi6da7fpepjaluawpi3dn3sb6uzfaa
{
  ALTER TYPE default::TelegramChannel {
      CREATE PROPERTY autoImportEnabled: std::bool {
          SET default := false;
      };
      CREATE PROPERTY lastImportedTgId: std::int64;
  };
};
