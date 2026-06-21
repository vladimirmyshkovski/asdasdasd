CREATE MIGRATION m1njmaserndisyy26xp45eneypcvvfklaswwavaaaaycpegwno4aiq
    ONTO m1cncgvgaknpk3ome55zij65exfj6cnsr7z2k2kof2zvsh66cucpea
{
  ALTER TYPE auth::ApiKey {
      DROP CONSTRAINT std::exclusive ON (.key_hash);
  };
  ALTER TYPE auth::ApiKey {
      ALTER PROPERTY key_hash {
          RENAME TO keyHash;
      };
  };
  ALTER TYPE auth::ApiKey {
      CREATE CONSTRAINT std::exclusive ON (.keyHash);
  };
  ALTER TYPE auth::ApiKey {
      ALTER PROPERTY created_at {
          RENAME TO createdAt;
      };
  };
  ALTER TYPE auth::ApiKey {
      ALTER PROPERTY key_prefix {
          RENAME TO keyPrefix;
      };
  };
  ALTER TYPE auth::Invitation {
      ALTER PROPERTY expires_at {
          RENAME TO expiresAt;
      };
  };
  ALTER TYPE auth::Member {
      ALTER PROPERTY joined_at {
          RENAME TO joinedAt;
      };
  };
  ALTER TYPE auth::Organization {
      ALTER PROPERTY created_at {
          RENAME TO createdAt;
      };
  };
  ALTER TYPE auth::Team {
      ALTER PROPERTY is_public {
          RENAME TO isPublic;
      };
  };
  ALTER TYPE auth::TeamMember {
      ALTER PROPERTY joined_at {
          RENAME TO joinedAt;
      };
  };
  ALTER TYPE auth::TeamMember {
      ALTER PROPERTY team_role {
          RENAME TO teamRole;
      };
  };
};
