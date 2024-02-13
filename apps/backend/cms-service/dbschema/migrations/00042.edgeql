CREATE MIGRATION m1v7p7vixyesggcf6w4ufgdxxkrrzmueanwbgq5gxxrce7kof2j57q
    ONTO m1vpszj4yuo7pbctzmqzt2u6jjmwkzssu6krh73jcu6hwmw7f5zm7a
{
  ALTER TYPE base::SoftDeleteble {
      ALTER PROPERTY deletedAt {
          CREATE REWRITE
              UPDATE 
              USING ((std::datetime_of_statement() IF (__specified__.isDeleted = true) ELSE __old__.deletedAt));
      };
  };
};
