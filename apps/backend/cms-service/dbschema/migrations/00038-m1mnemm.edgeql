CREATE MIGRATION m1mnemmalzdgwwhjmyxh6j6lazz6jtmrlsivg64xobmraebb3uuola
    ONTO m1erecw5bgpurdtsxl44dtamwjolpkbbxuedwrbfwfx6amsmskrdza
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY allow_all RENAME TO show_not_deleted;
  };
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY show_not_deleted USING (NOT (.isDeleted));
  };
};
