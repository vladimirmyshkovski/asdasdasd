CREATE MIGRATION m1o2p3odvpkgiujcwvlnwgytzdkynbmg6r4syc4mqvllf4uphcnepa
    ONTO m1bzqwngivzd4m3qxbkwkhjyyy2hiyweluqymtf73eox275w7mr45q
{
  ALTER TYPE base::SoftDeleteble {
      DROP ACCESS POLICY admin_has_full_access;
  };
  DROP GLOBAL base::user_role;
  ALTER TYPE default::Content DROP EXTENDING base::SoftDeleteble;
};
