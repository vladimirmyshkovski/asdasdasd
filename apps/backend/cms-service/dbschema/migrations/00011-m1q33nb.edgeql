CREATE MIGRATION m1q33nbmtulpx52yb542u42oug2nsw3hzzp4qradqejvkqh6k7oueq
    ONTO m1vfw4trdcbx76dr5bsqkyjwih75rcqmxecgrlc7bh5qnzk6k4fryq
{
  ALTER TYPE base::Currency {
      ALTER PROPERTY name {
          CREATE CONSTRAINT std::exclusive;
      };
      ALTER PROPERTY symbol {
          CREATE CONSTRAINT std::exclusive;
      };
  };
  ALTER TYPE default::Currency {
      ALTER PROPERTY name {
          CREATE CONSTRAINT std::exclusive;
      };
      ALTER PROPERTY symbol {
          CREATE CONSTRAINT std::exclusive;
      };
  };
};
