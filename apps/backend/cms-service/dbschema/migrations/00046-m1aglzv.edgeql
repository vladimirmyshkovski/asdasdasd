CREATE MIGRATION m1aglzvrwpxv5cisticlmmuiystakcw5tfiycguvt5a4nhi6c2bfla
    ONTO m16pbbbkcovppoygm6anlhympga2cjxechwtr6muftjjfoohx5vmrq
{
  ALTER TYPE default::Post {
      DROP LINK publication;
  };
};
