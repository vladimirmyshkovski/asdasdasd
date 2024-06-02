CREATE MIGRATION m1kdba33nn53cumq2kmvmifjaho3nwsar7xqnvgwylsef2pv6rh4eq
    ONTO m17isdbuq5tehgxpvzr3c4pqsg6ybgggrbt7ltrers4mvl57obwjja
{
  CREATE MODULE auth IF NOT EXISTS;
  CREATE TYPE auth::User {
      CREATE REQUIRED PROPERTY email: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY password: std::str;
  };
  CREATE TYPE auth::Account {
      CREATE REQUIRED LINK user: auth::User;
      CREATE REQUIRED PROPERTY email := (.user.email);
      CREATE REQUIRED PROPERTY password := (.user.password);
      CREATE REQUIRED PROPERTY code: std::str;
      CREATE REQUIRED PROPERTY verified: std::bool {
          SET default := false;
      };
  };
};
