CREATE MIGRATION m1l6cyitodwff3lqlfdgizqomtu4uugxkrltas7xs4xp3jiy5ntbca
    ONTO m1v7p7vixyesggcf6w4ufgdxxkrrzmueanwbgq5gxxrce7kof2j57q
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
              USING ((std::datetime_of_statement() IF (__specified__.isDeleted = true) ELSE <std::datetime>{}));
      };
  };
};
