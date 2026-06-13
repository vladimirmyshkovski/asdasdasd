CREATE MIGRATION m1be6kuwl4p2wy73u3lvs5dxl4kmfz3zbykileghhx7xb6qamh7awq
    ONTO initial
{
  CREATE TYPE default::User {
      CREATE REQUIRED PROPERTY email -> std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY password -> std::str;
  };
  CREATE TYPE default::Account {
      CREATE REQUIRED LINK user -> default::User;
      CREATE REQUIRED PROPERTY email := (.user.email);
      CREATE REQUIRED PROPERTY password := (.user.password);
      CREATE REQUIRED PROPERTY code -> std::str;
      CREATE REQUIRED PROPERTY verified -> std::bool {
          SET default := false;
      };
  };
};
