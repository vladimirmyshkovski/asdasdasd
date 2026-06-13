CREATE MIGRATION m1r5j42pf2zicfr6zba376fnat6meupvaz33wcvlfa6rkdpxcyfp2q
    ONTO m1rpmn46lwvwwifcxa4bmxzqzlmuaxokzrdb3kdu2lj4owkkkx2ukq
{
  ALTER TYPE default::TelegramChannel {
      CREATE REQUIRED PROPERTY accoun := (.app.id);
  };
  ALTER TYPE default::TelegramChannel {
      DROP PROPERTY account;
  };
};
