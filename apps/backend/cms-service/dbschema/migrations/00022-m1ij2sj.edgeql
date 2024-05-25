CREATE MIGRATION m1ij2sjycf7sn7e6hw3tm5nay5dh4gnewmqq4cad6l22p7vf2lkexq
    ONTO m1yf4dupa32m5e4shdp72t6rtybbpmiotumukbpuwvg5knovbhaacq
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted ALLOW SELECT;
  };
};
