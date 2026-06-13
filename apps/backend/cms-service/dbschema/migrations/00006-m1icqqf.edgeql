CREATE MIGRATION m1icqqf4g6ris2tyh7exovssvqmvnubv4k2jztmvz7324b7ncoiima
    ONTO m1pd3tsfrnmymtq766tjv6szr4oow76d6chqkytblsosnjdmifbsha
{
  ALTER TYPE default::PublicationActionOrder {
      ALTER PROPERTY expireDate {
          RENAME TO expireAt;
      };
  };
};
