CREATE MIGRATION m1balgbbszw5z37vhwgksqhozkeqqgkmkqus4kvhnibhxmt5nspnbq
    ONTO initial
{
  CREATE TYPE default::TelegramApp {
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE INDEX ON (.account);
      CREATE REQUIRED PROPERTY active: std::bool {
          SET default := false;
      };
      CREATE REQUIRED PROPERTY apiHash: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY apiId: std::int64 {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY password: std::str;
      CREATE REQUIRED PROPERTY phone: std::str;
      CREATE REQUIRED PROPERTY phoneCodeHash: std::str;
      CREATE REQUIRED PROPERTY sessionString: std::str;
  };
  CREATE TYPE default::TelegramChannel {
      CREATE MULTI LINK apps: default::TelegramApp;
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE INDEX ON (.account);
      CREATE REQUIRED PROPERTY username: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.username);
      CREATE REQUIRED PROPERTY raw: std::json;
      CREATE REQUIRED PROPERTY selected: std::bool {
          SET default := false;
      };
  };
  ALTER TYPE default::TelegramApp {
      CREATE MULTI LINK channels := (.<apps[IS default::TelegramChannel]);
  };
  CREATE TYPE default::TelegramBot {
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE INDEX ON (.account);
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY token: std::str;
  };
};
