CREATE MIGRATION m15jrd3cqwz2omrhivubuju5bpiozbak3rlb6uhim4brva3uo5ktra
    ONTO m1ndyidfmf6t2juacnyzrggcojjifyh6ifscldhdcqpjumbbvbpgjq
{
  ALTER TYPE default::Content DROP EXTENDING base::SoftDeleteble;
  ALTER GLOBAL base::disableSofdDeliting RENAME TO base::enableSofdDeliting;
  ALTER GLOBAL base::enableSofdDeliting SET default := true;
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted {
          DENY ALL;
          USING ((.isDeleted OR (GLOBAL base::enableSofdDeliting ?? false)));
      };
      CREATE ACCESS POLICY allow_all
          ALLOW ALL ;
  };
};
