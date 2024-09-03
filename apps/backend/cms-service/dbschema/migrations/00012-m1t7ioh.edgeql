CREATE MIGRATION m1t7ioh2tkipxb2cczyacttix6bgo4ukwthpdnkg27qfzmrthudr6q
    ONTO m1q33nbmtulpx52yb542u42oug2nsw3hzzp4qradqejvkqh6k7oueq
{
  ALTER TYPE default::PublicationActionOrder {
      CREATE PROPERTY processedExecutionsAmount := ((.processedExecutionsCount * .price.value));
  };
};
