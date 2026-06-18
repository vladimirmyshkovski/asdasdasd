CREATE MIGRATION m1cncgvgaknpk3ome55zij65exfj6cnsr7z2k2kof2zvsh66cucpea
    ONTO m1l3ykgdqh3p5uc6ktchww3kekixsya5f7kjvkqr3fbiyb6clcfvga
{
  CREATE TYPE auth::ApiKey {
      CREATE REQUIRED LINK organization: auth::Organization;
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE CONSTRAINT std::exclusive ON ((.organization, .name));
      CREATE REQUIRED PROPERTY key_hash: std::str;
      CREATE CONSTRAINT std::exclusive ON (.key_hash);
      CREATE REQUIRED LINK created_by: auth::Account;
      CREATE REQUIRED PROPERTY created_at: std::datetime {
          SET default := (std::datetime_current());
      };
      CREATE REQUIRED PROPERTY is_active: std::bool {
          SET default := true;
      };
      CREATE REQUIRED PROPERTY key_prefix: std::str;
  };
  ALTER TYPE auth::Organization {
      DROP PROPERTY deleted;
  };
};
