CREATE MIGRATION m1yz7xk4izqvfij5ygkgcbhpuxeyy72mxxl5bc4rws6hj4ktvt5qea
    ONTO m1zo64djq56hjhcmdmoxdzzouw33skfcy4rkdv66txowkdst6xdmpq
{
  ALTER TYPE default::Content DROP EXTENDING base::SoftDeleteble;
  ALTER GLOBAL base::enableSofdDeliting RENAME TO base::enableSoftDeliting;
};
