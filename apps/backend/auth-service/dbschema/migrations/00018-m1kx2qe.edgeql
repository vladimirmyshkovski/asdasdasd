CREATE MIGRATION m1kx2qewxz65icwcaonhdrgr5zyr4ezj5poll5q4ij4tcntrqwwxdq
    ONTO m16pbno2nx6cgf736utzbnbmztsrcs4vyazv5xkwmqctyaduf7awea
{
  CREATE SCALAR TYPE auth::AuditAction EXTENDING enum<OrganizationCreate, OrganizationUpdate, OrganizationDelete, MemberInvite, MemberJoin, MemberRemove, MemberRoleChange, InvitationCreate, InvitationAccept, InvitationRevoke, ApiKeyCreate, ApiKeyRevoke>;
  CREATE TYPE auth::AuditLogEntry {
      CREATE REQUIRED LINK actor: auth::Account;
      CREATE REQUIRED PROPERTY createdAt: std::datetime {
          SET default := (std::datetime_current());
      };
      CREATE INDEX ON ((.actor, .createdAt));
      CREATE LINK organization: auth::Organization;
      CREATE INDEX ON ((.organization, .createdAt));
      CREATE REQUIRED PROPERTY action: auth::AuditAction;
      CREATE PROPERTY metadata: std::json;
      CREATE REQUIRED PROPERTY resourceId: std::uuid;
      CREATE REQUIRED PROPERTY resourceType: std::str {
          CREATE CONSTRAINT std::max_len_value(64);
      };
  };
  ALTER TYPE auth::Organization {
      ALTER PROPERTY isDeleted {
          SET REQUIRED USING (<std::bool>{});
      };
  };
};
