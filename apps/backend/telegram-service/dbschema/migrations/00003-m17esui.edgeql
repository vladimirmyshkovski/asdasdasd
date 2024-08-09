CREATE MIGRATION m17esui6dvw5bapzd5rdsbl3vw42vsebfau7r6bpl3jvqmh5fi4bja
    ONTO m1bn7tcrcsdct7sndji35fsqsqvzjfj2rzsmlpbv3he54mol4reweq
{
  ALTER TYPE base::Amount {
      CREATE INDEX ON (.currency);
      CREATE INDEX ON (.value);
  };
  ALTER TYPE base::Currency {
      CREATE INDEX ON (.name);
      CREATE INDEX ON (.symbol);
  };
};
