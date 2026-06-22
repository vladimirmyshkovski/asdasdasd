CREATE MIGRATION m1zxx5ajda3ys53e26tm52wdg35pwd5rnpncbhu7gweyngtpwctv7a
    ONTO m1njmaserndisyy26xp45eneypcvvfklaswwavaaaaycpegwno4aiq
{
  ALTER TYPE auth::ApiKey {
      ALTER LINK created_by {
          RENAME TO createdBy;
      };
  };
  ALTER TYPE auth::ApiKey {
      ALTER PROPERTY is_active {
          RENAME TO isActive;
      };
  };
};
