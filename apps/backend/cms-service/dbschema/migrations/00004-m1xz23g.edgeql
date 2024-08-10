CREATE MIGRATION m1xz23gklen2slhvtkthdpdrpaw6wymsaxhmci73vqduvp4dyba7ka
    ONTO m1ywg6atjr5mlefhhu5xi7uwvlrh5evpbc3dffsuzgo73to5rpdr6a
{
  ALTER TYPE base::Enabled {
      CREATE INDEX ON (.enabled);
  };
  ALTER TYPE base::Verified {
      CREATE INDEX ON (.verified);
  };
  ALTER TYPE default::Content {
      ALTER PROPERTY raw {
          CREATE ANNOTATION std::description := 'Raw version of content in JSON format.';
          CREATE ANNOTATION std::title := 'Raw data (JSON)';
      };
  };
  CREATE SCALAR TYPE default::PublicationActionOrderStatus EXTENDING enum<Archived, Created, Processed, Completed, Canceled>;
  CREATE ABSTRACT TYPE default::PublicationActionOrder EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE REQUIRED LINK publication: default::Publication;
      CREATE REQUIRED PROPERTY count: std::int32 {
          SET default := 0;
      };
      CREATE REQUIRED PROPERTY status: default::PublicationActionOrderStatus {
          SET default := (default::PublicationActionOrderStatus.Created);
      };
  };
  ALTER TYPE default::Publication {
      CREATE MULTI LINK orders := (.<publication[IS default::PublicationActionOrder]);
  };
  CREATE ABSTRACT TYPE default::PublicationEmoji EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY emoji: std::str;
  };
  CREATE ABSTRACT TYPE default::PublicationActionOrderExecution EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY status: default::PublicationActionOrderStatus {
          SET default := (default::PublicationActionOrderStatus.Created);
      };
      CREATE REQUIRED PROPERTY telegramAppId: std::uuid;
  };
  CREATE TYPE default::PublicationEmojisOrder EXTENDING default::PublicationActionOrder {
      CREATE REQUIRED LINK emoji: default::PublicationEmoji;
  };
  CREATE TYPE default::PublicationJoinsOrder EXTENDING default::PublicationActionOrder;
  CREATE TYPE default::PublicationViewsOrder EXTENDING default::PublicationActionOrder;
  CREATE TYPE default::PublicationEmojisOrderExecution EXTENDING default::PublicationActionOrderExecution {
      CREATE REQUIRED LINK order: default::PublicationEmojisOrder;
  };
  CREATE TYPE default::PublicationJoinsOrderExecution EXTENDING default::PublicationActionOrderExecution {
      CREATE REQUIRED LINK order: default::PublicationJoinsOrder;
  };
  CREATE TYPE default::PublicationViewsOrderExecution EXTENDING default::PublicationActionOrderExecution {
      CREATE REQUIRED LINK order: default::PublicationViewsOrder;
  };
  ALTER TYPE default::PublicationEmojisOrder {
      CREATE MULTI LINK executions := (.<order[IS default::PublicationEmojisOrderExecution]);
  };
  ALTER TYPE default::PublicationJoinsOrder {
      CREATE MULTI LINK executions := (.<order[IS default::PublicationJoinsOrderExecution]);
  };
  ALTER TYPE default::PublicationViewsOrder {
      CREATE MULTI LINK executions := (.<order[IS default::PublicationViewsOrderExecution]);
  };
};
