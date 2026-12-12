CREATE MIGRATION m1nef7ffvmrc5b7hll2irokvzh6zgmmqqcvw6ognfcbzrwniqy7s4a
    ONTO m1oamt4bgqu25ajjhtspqi5bjox6sb7krs2b55zqehhht7ktxrszbq
{
  ALTER TYPE default::PublicationActionOrder {
      CREATE PROPERTY idempotencyKey: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
  };
};
