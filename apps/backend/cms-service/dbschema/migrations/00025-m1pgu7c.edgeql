CREATE MIGRATION m1pgu7cut2zlsp4lassyxzobepjremufhmmpyt5fjz4vbbq5qs5uvq
    ONTO m1t2r2jkt6hzojcxwyznwpfychfrzz36ty5jw5k5ndyytylctqyw2q
{
  ALTER TYPE base::SoftDeleteble {
      CREATE ACCESS POLICY restore_deleted
          ALLOW UPDATE USING ((GLOBAL base::enableSofdDeliting ?? false));
  };
};
