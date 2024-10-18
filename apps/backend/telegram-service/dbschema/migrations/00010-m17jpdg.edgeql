CREATE MIGRATION m17jpdgc4k2x3jr32hew73tgmypdd7njz2shwofkhzcztkts6g26rq
    ONTO m1r5j42pf2zicfr6zba376fnat6meupvaz33wcvlfa6rkdpxcyfp2q
{
  ALTER TYPE default::TelegramChannel {
      ALTER PROPERTY accoun {
          RENAME TO account;
      };
  };
};
