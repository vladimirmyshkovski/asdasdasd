CREATE MIGRATION m1iv2zkld36wyvzasxreiwzmrapf5nae6ngu27wkhkflvebwi2j2va
    ONTO m1pgu7cut2zlsp4lassyxzobepjremufhmmpyt5fjz4vbbq5qs5uvq
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted USING ((.isDeleted AND (GLOBAL base::enableSofdDeliting ?? true)));
      DROP ACCESS POLICY restore_deleted;
  };
};
