CREATE MIGRATION m1ahvktoqtex7fxqbi4p7rjxes2ukj42n7pglwvnbwy4f47l3o5zuq
    ONTO m1vww43c7hzokx2vgmce3idjmifztntlblwoxqxbiiepgzwjtiaaba
{
  ALTER TYPE default::PublicationActionOrderExecution {
      ALTER LINK order {
          RESET default;
      };
  };
};
