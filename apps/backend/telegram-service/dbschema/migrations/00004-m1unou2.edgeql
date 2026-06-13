CREATE MIGRATION m1unou2tqgfzzmrhp6n65vqy4oodad7mzpj4icyca4jhk3vgtu7xpq
    ONTO m17esui6dvw5bapzd5rdsbl3vw42vsebfau7r6bpl3jvqmh5fi4bja
{
  ALTER TYPE base::Timestamp {
      CREATE INDEX ON (.createdAt);
      CREATE INDEX ON (.updatedAt);
  };
  ALTER TYPE base::Creator {
      CREATE INDEX ON (.creator);
  };
  ALTER TYPE base::Owner {
      CREATE INDEX ON (.owner);
  };
  ALTER TYPE base::Enabled {
      CREATE INDEX ON (.enabled);
  };
  ALTER TYPE base::Event {
      CREATE INDEX ON (.startAt);
      CREATE INDEX ON (.endAt);
  };
  ALTER TYPE base::SoftDeleteble {
      CREATE INDEX ON (.isDeleted);
      CREATE INDEX ON (.deletedAt);
  };
  ALTER TYPE base::Verified {
      CREATE INDEX ON (.verified);
  };
};
