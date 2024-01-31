CREATE MIGRATION m1z3ehvqrqutk575fethawbn4vzdqr4l6m37wcinxsl5xczhgbthsa
    ONTO m1rhwdp4uphbz76grxmlbmsodx2bzmogkruymy7mk5gaqw6i5whe4q
{
  ALTER GLOBAL base::enableSofdDeliting SET REQUIRED;
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted USING ((.isDeleted AND GLOBAL base::enableSofdDeliting));
  };
};
