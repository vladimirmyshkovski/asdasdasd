CREATE MIGRATION m1tafujny76sf7x4n43ly2sjiqw533w2dayvb3pnpozdfouueotc4q
    ONTO m1orssh3ci5y47wq6glrzzss7cn6e7tv26togo6w4mg3svgwk6tzmq
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted USING (.isDeleted);
      DROP PROPERTY deletedAt;
  };
};
