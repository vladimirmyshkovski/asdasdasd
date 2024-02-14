CREATE MIGRATION m1cykdftxfkf2riotryy26vz6b6lljwotjukzz57z2xypqso3szblq
    ONTO m1l6cyitodwff3lqlfdgizqomtu4uugxkrltas7xs4xp3jiy5ntbca
{
  ALTER TYPE base::SoftDeleteble {
      ALTER PROPERTY deletedAt {
          DROP REWRITE
              UPDATE ;
          };
      };
  ALTER TYPE base::SoftDeleteble {
      ALTER PROPERTY deletedAt {
          CREATE REWRITE
              UPDATE 
              USING ((std::datetime_of_statement() IF (__subject__.isDeleted = true) ELSE <std::datetime>{}));
      };
  };
};
