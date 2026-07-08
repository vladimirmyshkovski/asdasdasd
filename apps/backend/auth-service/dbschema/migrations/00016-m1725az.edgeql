CREATE MIGRATION m1725azhqse23szknf6kw73szysycr5y4bqh4ocujuok2zcemuosrq
    ONTO m1zxx5ajda3ys53e26tm52wdg35pwd5rnpncbhu7gweyngtpwctv7a
{
  ALTER TYPE auth::Organization {
      CREATE PROPERTY deletedAt: std::datetime;
      CREATE PROPERTY isDeleted: std::bool {
          SET default := false;
      };
  };
};
