CREATE MIGRATION m1vww43c7hzokx2vgmce3idjmifztntlblwoxqxbiiepgzwjtiaaba
    ONTO m1bfrniowxn5nxlyys6luwinn6wm6izh3qdiixbhnxnfqqkgfva7pa
{
  ALTER TYPE default::PublicationActionOrderExecution {
      CREATE PROPERTY actor: tuple<platform: default::Platform, actorId: std::uuid>;
  };
  ALTER TYPE default::PublicationActionOrderExecution {
      DROP PROPERTY telegramAppId;
  };
};
