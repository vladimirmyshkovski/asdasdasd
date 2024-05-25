CREATE MIGRATION m1t2r2jkt6hzojcxwyznwpfychfrzz36ty5jw5k5ndyytylctqyw2q
    ONTO m1glnfygj5caqq3x5e7db2gw3txwwbqhz3w3n4ej4ff6rlmgaij7uq
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted DENY ALL;
  };
};
