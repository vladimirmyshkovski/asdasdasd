CREATE MIGRATION m15m4qbefb6pnlmgekmak6332gtbwt3ri2ckpdbejl55qyji4fm6sa
    ONTO m1jlquifxekamg6alaakosqinqutxuxpccdrvmvl42avhswgo536hq
{
  ALTER TYPE default::Content DROP EXTENDING base::SoftDeleteble;
  ALTER GLOBAL base::enableSofdDeliting RENAME TO base::disableSofdDeliting;
  ALTER GLOBAL base::disableSofdDeliting SET default := false;
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted {
          ALLOW ALL;
          USING ((NOT (.isDeleted) OR (GLOBAL base::disableSofdDeliting ?? true)));
      };
  };
};
