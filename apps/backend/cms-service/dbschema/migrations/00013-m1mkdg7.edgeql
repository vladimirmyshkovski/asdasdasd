CREATE MIGRATION m1mkdg7fatlg2vnf54jxdibgmnf2to2nro6msoouyew5a45vi5slqq
    ONTO m1gzymp7355el4dkchudqprlyzh7q44oun6tmkyda7yoqglihskdpq
{
  # Tenant scoping: every CMS row now belongs to exactly one organization.
  # There is no ownership information for pre-existing rows, so any legacy
  # row is backfilled with the nil UUID: it becomes orphaned and invisible
  # to every tenant rather than leaking into an arbitrary one.
  ALTER TYPE default::Content {
      CREATE REQUIRED PROPERTY organizationId: std::uuid {
          SET REQUIRED USING (<uuid>'00000000-0000-0000-0000-000000000000');
      };
      CREATE INDEX ON (.organizationId);
  };
  ALTER TYPE default::Plan {
      CREATE REQUIRED PROPERTY organizationId: std::uuid {
          SET REQUIRED USING (<uuid>'00000000-0000-0000-0000-000000000000');
      };
      CREATE INDEX ON (.organizationId);
  };
  ALTER TYPE default::Publication {
      CREATE REQUIRED PROPERTY organizationId: std::uuid {
          SET REQUIRED USING (<uuid>'00000000-0000-0000-0000-000000000000');
      };
      CREATE INDEX ON (.organizationId);
  };
};
