CREATE MIGRATION m1jlupgtzcvnor2xrwxpcod3mxcdqvalw3xkrh7x3ztglzmzjrvzsa
    ONTO m1idh5fb6ol5haq5ajbvwp6w4ke27ebxzmzzxfexcmsgw5rix6z5zq
{
  ALTER TYPE base::SoftDeleteble {
      CREATE ACCESS POLICY _start
          ALLOW ALL ;
  };
};
