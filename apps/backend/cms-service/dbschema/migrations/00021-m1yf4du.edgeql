CREATE MIGRATION m1yf4dupa32m5e4shdp72t6rtybbpmiotumukbpuwvg5knovbhaacq
    ONTO m1byo5udqk5dmqkkguh645kqakrscsu6r35zra2l6k72l6yhj4tepq
{
  ALTER TYPE base::SoftDeleteble {
      DROP ACCESS POLICY _start;
  };
};
