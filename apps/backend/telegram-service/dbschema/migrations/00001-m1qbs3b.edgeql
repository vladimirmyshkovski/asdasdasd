CREATE MIGRATION m1qbs3bpjjzixz5leg4qrxkhnjfaiqbbhwykn3ciko2nm3zdqi6yuq
    ONTO initial
{
  CREATE EXTENSION pgvector VERSION '0.5';
  CREATE EXTENSION ai VERSION '1.0';
  CREATE MODULE base IF NOT EXISTS;
  CREATE REQUIRED GLOBAL base::enableSoftDeliting -> std::bool {
      SET default := true;
  };
  CREATE ABSTRACT TYPE base::SoftDeleteble {
      CREATE REQUIRED PROPERTY isDeleted: std::bool {
          SET default := false;
      };
      CREATE ACCESS POLICY hide_deleted
          DENY ALL USING ((.isDeleted AND GLOBAL base::enableSoftDeliting));
      CREATE ACCESS POLICY allow_all
          ALLOW ALL ;
      CREATE PROPERTY deletedAt: std::datetime;
  };
  CREATE ABSTRACT TYPE base::Currency {
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY symbol: std::str;
  };
  CREATE ABSTRACT TYPE base::Amount {
      CREATE REQUIRED LINK currency: base::Currency;
      CREATE REQUIRED PROPERTY value: std::str;
  };
  CREATE ABSTRACT TYPE base::Timestamp {
      CREATE REQUIRED PROPERTY createdAt: std::datetime {
          SET default := (std::datetime_of_statement());
          SET readonly := true;
      };
      CREATE REQUIRED PROPERTY updatedAt: std::datetime {
          SET default := (std::datetime_of_statement());
          CREATE REWRITE
              UPDATE 
              USING (std::datetime_of_statement());
      };
  };
  CREATE ABSTRACT TYPE base::Creator EXTENDING base::Timestamp {
      CREATE REQUIRED PROPERTY creator: std::uuid;
  };
  CREATE ABSTRACT TYPE base::Owner EXTENDING base::Creator {
      CREATE REQUIRED PROPERTY owner: std::uuid;
  };
  CREATE ABSTRACT TYPE base::Enabled {
      CREATE REQUIRED PROPERTY enabled: std::bool {
          SET default := false;
      };
  };
  CREATE ABSTRACT TYPE base::Event {
      CREATE REQUIRED PROPERTY endAt: std::datetime;
      CREATE REQUIRED PROPERTY startAt: std::datetime;
      CREATE CONSTRAINT std::expression ON ((.startAt < .endAt));
  };
  CREATE ABSTRACT TYPE base::TimestampEvent EXTENDING base::Timestamp, base::Event;
  CREATE SCALAR TYPE default::Platform EXTENDING enum<Telegram>;
  CREATE TYPE default::TelegramPost EXTENDING base::Timestamp {
      CREATE REQUIRED PROPERTY platform: default::Platform;
      CREATE PROPERTY raw: std::json;
      CREATE REQUIRED PROPERTY url: std::str;
  };
  CREATE ABSTRACT TYPE base::Verified {
      CREATE REQUIRED PROPERTY verified: std::bool {
          SET default := false;
      };
  };
  CREATE TYPE default::TelegramApp {
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE INDEX ON (.account);
      CREATE REQUIRED PROPERTY active: std::bool {
          SET default := false;
      };
      CREATE REQUIRED PROPERTY apiHash: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY apiId: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY password: std::str;
      CREATE REQUIRED PROPERTY phone: std::str;
      CREATE REQUIRED PROPERTY phoneCodeHash: std::str;
      CREATE REQUIRED PROPERTY sessionString: std::str;
  };
  CREATE TYPE default::TelegramChannel {
      CREATE REQUIRED LINK app: default::TelegramApp;
      CREATE INDEX ON (.app);
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE INDEX ON (.account);
      CREATE REQUIRED PROPERTY username: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.username);
      CREATE REQUIRED PROPERTY accessHash: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY channelId: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY raw: std::json;
      CREATE REQUIRED PROPERTY selected: std::bool {
          SET default := false;
      };
  };
  ALTER TYPE default::TelegramApp {
      CREATE MULTI LINK channels := (.<app[IS default::TelegramChannel]);
  };
  CREATE TYPE default::TelegramBot {
      CREATE REQUIRED PROPERTY account: std::uuid;
      CREATE INDEX ON (.account);
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE REQUIRED PROPERTY token: std::str;
  };
  ALTER TYPE default::TelegramPost {
      CREATE REQUIRED LINK channel: default::TelegramChannel;
  };
  CREATE SCALAR TYPE base::Platform EXTENDING enum<Telegram>;
};
