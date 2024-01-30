CREATE MIGRATION m1byo5udqk5dmqkkguh645kqakrscsu6r35zra2l6k72l6yhj4tepq
    ONTO m1jlupgtzcvnor2xrwxpcod3mxcdqvalw3xkrh7x3ztglzmzjrvzsa
{
  CREATE GLOBAL base::enableSofdDeliting -> std::bool {
      SET default := true;
  };
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted USING ((.isDeleted ?= GLOBAL base::enableSofdDeliting));
  };
};
