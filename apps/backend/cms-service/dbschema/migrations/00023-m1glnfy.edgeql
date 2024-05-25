CREATE MIGRATION m1glnfygj5caqq3x5e7db2gw3txwwbqhz3w3n4ej4ff6rlmgaij7uq
    ONTO m1ij2sjycf7sn7e6hw3tm5nay5dh4gnewmqq4cad6l22p7vf2lkexq
{
  ALTER TYPE base::SoftDeleteble {
      CREATE ACCESS POLICY _start
          ALLOW ALL ;
      ALTER ACCESS POLICY hide_deleted DENY SELECT;
  };
};
