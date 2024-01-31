CREATE MIGRATION m1co53rygi3tuehd6augbiri3p6ynltk5kugczkssblredwi6reghq
    ONTO m1z3ehvqrqutk575fethawbn4vzdqr4l6m37wcinxsl5xczhgbthsa
{
  ALTER TYPE base::SoftDeleteble {
      DROP ACCESS POLICY allow_all;
  };
};
