CREATE MIGRATION m1hrfqbsrqmi43rcymrrw76dg3adq5cyekkkhtonbl7qxrvdutlvxa
    ONTO m1o2p3odvpkgiujcwvlnwgytzdkynbmg6r4syc4mqvllf4uphcnepa
{
  ALTER TYPE default::Content EXTENDING base::SoftDeleteble LAST;
};
