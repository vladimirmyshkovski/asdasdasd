CREATE MIGRATION m1rpmn46lwvwwifcxa4bmxzqzlmuaxokzrdb3kdu2lj4owkkkx2ukq
    ONTO m1hy5pscjec2lwetdrz3b2deygvff2kpzd7me7i3gemmnibpqsuiwq
{
  ALTER TYPE default::TelegramChannel {
      DROP LINK account;
  };
  ALTER TYPE default::TelegramChannel {
      CREATE PROPERTY account := (((SELECT
          default::TelegramApp
      FILTER
          (.id = default::TelegramChannel.app.id)
      )).account);
  };
};
