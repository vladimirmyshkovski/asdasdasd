CREATE MIGRATION m1ztmejbuqjpgf6uiicbvmgyyx53dpcvnin5rnta2ofpcg5bjfpfga
    ONTO m1kx2qewxz65icwcaonhdrgr5zyr4ezj5poll5q4ij4tcntrqwwxdq
{
  ALTER TYPE auth::AuditLogEntry {
      ALTER LINK actor {
          ON TARGET DELETE ALLOW;
      };
      ALTER LINK organization {
          ON TARGET DELETE ALLOW;
      };
  };
};
