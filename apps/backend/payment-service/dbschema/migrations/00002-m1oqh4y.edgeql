CREATE MIGRATION m1oqh4y2d6k5w6xaclsc7snjw53wg7coxltz75nouiwiendcvcapvq
    ONTO m1orxv7sihkf43ichg7geqjrfrqlkge756bcb7mtctluh47cmfnuva
{
  ALTER TYPE default::PaymentBill {
      ALTER PROPERTY account {
          CREATE CONSTRAINT std::exclusive;
      };
  };
  CREATE TYPE default::PaymentPlanConfiguration {
      CREATE REQUIRED PROPERTY cmsPlans: std::int32 {
          SET default := 5;
          CREATE CONSTRAINT std::max_value(1000);
          CREATE CONSTRAINT std::min_value(0);
      };
      CREATE REQUIRED PROPERTY cmsPubliations: std::int32 {
          SET default := 1000;
          CREATE CONSTRAINT std::max_value(1000000000);
          CREATE CONSTRAINT std::min_value(0);
      };
      CREATE REQUIRED PROPERTY telegramApps: std::int32 {
          SET default := 1;
          CREATE CONSTRAINT std::max_value(100);
          CREATE CONSTRAINT std::min_value(0);
      };
      CREATE REQUIRED PROPERTY telegramBots: std::int32 {
          SET default := 1;
          CREATE CONSTRAINT std::max_value(100);
          CREATE CONSTRAINT std::min_value(0);
      };
      CREATE REQUIRED PROPERTY telegramChannels: std::int32 {
          SET default := 5;
          CREATE CONSTRAINT std::max_value(1000);
          CREATE CONSTRAINT std::min_value(0);
      };
  };
};
