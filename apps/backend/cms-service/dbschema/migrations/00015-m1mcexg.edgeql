CREATE MIGRATION m1mcexgcub5yat5qxel6koncuymife4pozeaocebr65sbxhnnaxqia
    ONTO m1tafujny76sf7x4n43ly2sjiqw533w2dayvb3pnpozdfouueotc4q
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted {
          ALLOW ALL;
          USING (NOT (.isDeleted));
      };
  };
};
