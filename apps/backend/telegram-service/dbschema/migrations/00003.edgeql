CREATE MIGRATION m1uwg3qaimjtnkv6tsdulxwnkbgruothk2mlghcre74gvwerousyiq
    ONTO m1vanlqy6zr35rduovw5hoihctfbzwoeebeew7ybqykxhg4se26jzq
{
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
      CREATE REQUIRED PROPERTY channel: std::uuid;
      CREATE REQUIRED PROPERTY platform: default::Platform;
      CREATE PROPERTY raw: std::json;
      CREATE REQUIRED PROPERTY url: std::str;
  };
  CREATE ABSTRACT TYPE base::Verified {
      CREATE REQUIRED PROPERTY verified: std::bool {
          SET default := false;
      };
  };
};
