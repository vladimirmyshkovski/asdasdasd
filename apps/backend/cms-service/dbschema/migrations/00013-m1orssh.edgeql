CREATE MIGRATION m1orssh3ci5y47wq6glrzzss7cn6e7tv26togo6w4mg3svgwk6tzmq
    ONTO m1hrfqbsrqmi43rcymrrw76dg3adq5cyekkkhtonbl7qxrvdutlvxa
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted USING (NOT (.isDeleted));
  };
};
