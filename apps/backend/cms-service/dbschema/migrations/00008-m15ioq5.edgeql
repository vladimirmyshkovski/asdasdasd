CREATE MIGRATION m15ioq54kxtrmvgzpbqs2mkenv2dugn4z2zaryk2z66lr4rvd3bxbq
    ONTO m1ek2dziqterrc25blrz2bnyui3vtyejbapiuyzt6jhdrsimhaibuq
{
  ALTER TYPE base::Deleteble {
      DROP PROPERTY deletedAt;
  };
  CREATE ABSTRACT TYPE base::SoftDeleteble {
      CREATE REQUIRED PROPERTY deleted: std::bool {
          SET default := false;
      };
      CREATE ACCESS POLICY hide_deleted
          ALLOW ALL USING (.deleted);
  };
  ALTER TYPE default::Content {
      DROP EXTENDING base::Deleteble;
      EXTENDING base::SoftDeleteble LAST;
  };
  DROP TYPE base::Deleteble;
};
