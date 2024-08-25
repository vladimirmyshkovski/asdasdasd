CREATE MIGRATION m1kyqrlpqjhfggqjn4x6zknjsh2kssym6iyhfbbaqfqv5tw57kcdrq
    ONTO m1ujsw26sqbdkmiqfr3un3vltfbfn4hk2kkgzxpasjd7deghs5plbq
{
  ALTER TYPE default::Content {
      CREATE LINK next: default::Content {
          CREATE ANNOTATION std::description := 'Link on next version of this content if such one exist';
          CREATE ANNOTATION std::title := 'Next content';
      };
      CREATE LINK prev: default::Content {
          CREATE ANNOTATION std::description := 'Link on previous version of this content if such one exist';
          CREATE ANNOTATION std::title := 'Previous content';
      };
  };
};
