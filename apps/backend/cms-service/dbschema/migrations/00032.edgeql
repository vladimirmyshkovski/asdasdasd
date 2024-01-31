CREATE MIGRATION m1rhwdp4uphbz76grxmlbmsodx2bzmogkruymy7mk5gaqw6i5whe4q
    ONTO m14meywxgqpwjotz6bq3lmin2wrajp23anljqgabovi4wdwuesb5xa
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted USING ((.isDeleted AND (GLOBAL base::enableSofdDeliting ?? false)));
  };
};
