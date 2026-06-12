CREATE MIGRATION m1ajyp3datpbcbmwffkyym4eipt4f6ikaqi4tiu3ja3h22bxyxbeta
    ONTO m15bgqq2dlaoqtchbpwibcw6calv6otv5mp3sqvyjgr753ikfr2dhq
{
  CREATE SCALAR TYPE auth::Permission EXTENDING enum<Owner, OrgInvite, OrgRemoveMember, OrgChangeRoles, BillingView, BillingDeposit, BillingWithdraw, CmsAppConnect, CmsAppDisconnect, CmsPostCreate, CmsPostDelete, TaskCreate, TaskCancel, TaskModerate>;
  CREATE TYPE auth::CustomRole {
      CREATE REQUIRED PROPERTY permissions: array<auth::Permission>;
      CREATE REQUIRED PROPERTY name: std::str;
  };
  CREATE TYPE auth::Member {
      CREATE REQUIRED LINK account: auth::Account;
      CREATE REQUIRED LINK role: auth::CustomRole;
      CREATE REQUIRED PROPERTY joined_at: std::datetime {
          SET default := (std::datetime_current());
      };
  };
  ALTER TYPE auth::Account {
      CREATE MULTI LINK memberships := (.<account[IS auth::Member]);
  };
  CREATE TYPE auth::Organization {
      CREATE REQUIRED PROPERTY created_at: std::datetime {
          SET default := (std::datetime_current());
      };
      CREATE REQUIRED PROPERTY name: std::str;
  };
  ALTER TYPE auth::CustomRole {
      CREATE REQUIRED LINK organization: auth::Organization;
      CREATE CONSTRAINT std::exclusive ON ((.organization, .name));
  };
  ALTER TYPE auth::Organization {
      CREATE MULTI LINK custom_roles := (.<organization[IS auth::CustomRole]);
  };
  CREATE TYPE auth::Invitation {
      CREATE REQUIRED LINK role: auth::CustomRole;
      CREATE REQUIRED LINK organization: auth::Organization;
      CREATE REQUIRED PROPERTY accepted: std::bool {
          SET default := false;
      };
      CREATE REQUIRED PROPERTY email: std::str;
      CREATE REQUIRED PROPERTY expires_at: std::datetime;
      CREATE REQUIRED PROPERTY token: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
  };
  ALTER TYPE auth::Organization {
      CREATE MULTI LINK invitations := (.<organization[IS auth::Invitation]);
  };
  ALTER TYPE auth::Member {
      CREATE REQUIRED LINK organization: auth::Organization;
      CREATE CONSTRAINT std::exclusive ON ((.organization, .account));
  };
  ALTER TYPE auth::Organization {
      CREATE MULTI LINK members := (.<organization[IS auth::Member]);
  };
};
