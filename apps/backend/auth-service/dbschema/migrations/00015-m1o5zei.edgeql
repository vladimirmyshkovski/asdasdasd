CREATE MIGRATION m1o5zeirngolodqexepzyckdet3okx2kqojyqueuohmqxrcbz7npka
    ONTO m1jm32u6vge72rkhygvgh74a4ynsa7fiddnnv365ltnkfbnkxh2njq
{
  ALTER TYPE auth::User {
      DROP PROPERTY name;
  };
};
