CREATE MIGRATION m1atgofsuejrwnytrwl5lhaagjrctd53ulftq55ky3vfpe6qhpwzza
    ONTO m1ajyp3datpbcbmwffkyym4eipt4f6ikaqi4tiu3ja3h22bxyxbeta
{
  CREATE TYPE auth::Team {
      CREATE REQUIRED LINK organization: auth::Organization;
      CREATE REQUIRED PROPERTY slug: std::str;
      CREATE CONSTRAINT std::exclusive ON ((.organization, .slug));
      CREATE REQUIRED PROPERTY is_public: std::bool {
          SET default := false;
      };
      CREATE REQUIRED PROPERTY name: std::str;
  };
  ALTER TYPE auth::Organization {
      CREATE MULTI LINK teams := (.<organization[IS auth::Team]);
  };
  CREATE SCALAR TYPE auth::TeamRole EXTENDING enum<Maintainer, Contributor, Viewer>;
  CREATE TYPE auth::TeamMember {
      CREATE REQUIRED LINK team: auth::Team;
      CREATE REQUIRED LINK member: auth::Member;
      CREATE CONSTRAINT std::exclusive ON ((.team, .member));
      CREATE REQUIRED PROPERTY joined_at: std::datetime {
          SET default := (std::datetime_current());
      };
      CREATE REQUIRED PROPERTY team_role: auth::TeamRole;
  };
  ALTER TYPE auth::Team {
      CREATE MULTI LINK members := (.<team[IS auth::TeamMember]);
  };
};
