CREATE MIGRATION m1idh5fb6ol5haq5ajbvwp6w4ke27ebxzmzzxfexcmsgw5rix6z5zq
    ONTO m1gzsa3oafbhxhkrzio2zkq4x7uoid5hweaqgtjw3tvbzbwgsrrita
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted {
          DENY SELECT;
          USING (.isDeleted);
      };
  };
};
