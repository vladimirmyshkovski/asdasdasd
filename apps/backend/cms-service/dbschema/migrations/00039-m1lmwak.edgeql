CREATE MIGRATION m1lmwakrruklwk4nmy7v4iyui4rq2czla4cahrqagsqr4kabfd4ouq
    ONTO m1mnemmalzdgwwhjmyxh6j6lazz6jtmrlsivg64xobmraebb3uuola
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY show_not_deleted RENAME TO allow_all;
  };
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY allow_all RESET EXPRESSION;
  };
};
