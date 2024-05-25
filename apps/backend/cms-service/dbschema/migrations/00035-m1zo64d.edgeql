CREATE MIGRATION m1zo64djq56hjhcmdmoxdzzouw33skfcy4rkdv66txowkdst6xdmpq
    ONTO m1co53rygi3tuehd6augbiri3p6ynltk5kugczkssblredwi6reghq
{
  ALTER TYPE base::SoftDeleteble {
      CREATE ACCESS POLICY allow_all
          ALLOW ALL ;
  };
};
