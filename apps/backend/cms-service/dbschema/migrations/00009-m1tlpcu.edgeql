CREATE MIGRATION m1tlpcunbd3awjucvf4joajmbrk27hm7zpgyh725l42whh33rr5cvq
    ONTO m15ioq54kxtrmvgzpbqs2mkenv2dugn4z2zaryk2z66lr4rvd3bxbq
{
  CREATE GLOBAL base::user_role -> std::str {
      SET default := 'user';
  };
  ALTER TYPE base::SoftDeleteble {
      CREATE ACCESS POLICY admin_has_full_access
          ALLOW ALL USING ((GLOBAL base::user_role ?= 'admin'));
  };
  ALTER TYPE default::Content DROP EXTENDING base::SoftDeleteble;
  ALTER TYPE base::SoftDeleteble {
      ALTER PROPERTY deleted {
          RENAME TO isDeleted;
      };
      ALTER ACCESS POLICY hide_deleted {
          DENY ALL;
          USING (.isDeleted);
      };
  };
  ALTER TYPE base::SoftDeleteble {
      CREATE PROPERTY deletedAt: std::datetime;
  };
};
