CREATE MIGRATION m1kofaims25t4cwo22qvyh2kgwwpuox3nvvt2kn2ubz5c73u2rn3xq
    ONTO m1kyqrlpqjhfggqjn4x6zknjsh2kssym6iyhfbbaqfqv5tw57kcdrq
{
  ALTER TYPE default::Content {
      DROP LINK next;
      DROP LINK prev;
  };
  ALTER TYPE default::Content {
      CREATE PROPERTY next: std::uuid {
          CREATE ANNOTATION std::description := 'Link on next version of this content if such one exist';
          CREATE ANNOTATION std::title := 'Next content';
      };
  };
  ALTER TYPE default::Content {
      CREATE PROPERTY prev: std::uuid {
          CREATE ANNOTATION std::description := 'Link on previous version of this content if such one exist';
          CREATE ANNOTATION std::title := 'Previous content';
      };
  };
};
