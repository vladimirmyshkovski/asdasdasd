CREATE MIGRATION m1rw2kl3bx2kp2eihe3mq3nvuknjfbn3maxiz6br4f2tjlffbcu27q
    ONTO initial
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
      CREATE PROPERTY deletedAt: std::datetime {
          CREATE REWRITE
              UPDATE 
              USING ((std::datetime_of_statement() IF (__subject__.isDeleted = true) ELSE <std::datetime>{}));
      };
      CREATE ACCESS POLICY allow_all
          ALLOW ALL ;
      CREATE INDEX ON (.isDeleted);
      CREATE INDEX ON (.deletedAt);
  };
  CREATE ABSTRACT TYPE base::Timestamp {
      CREATE REQUIRED PROPERTY createdAt: std::datetime {
          SET default := (std::datetime_of_statement());
          SET readonly := true;
          CREATE ANNOTATION std::title := 'Created at';
      };
      CREATE REQUIRED PROPERTY updatedAt: std::datetime {
          SET default := (std::datetime_of_statement());
          CREATE REWRITE
              UPDATE 
              USING (std::datetime_of_statement());
      };
      CREATE INDEX ON (.createdAt);
      CREATE INDEX ON (.updatedAt);
  };
  CREATE TYPE default::Content EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY versionId: std::str {
          SET default := '1';
          CREATE ANNOTATION std::description := 'Version Identifier of content.';
          CREATE ANNOTATION std::title := 'Version Id';
      };
      CREATE INDEX ON (.versionId);
      CREATE REQUIRED PROPERTY raw: std::json {
          CREATE ANNOTATION std::description := 'Raw version of content in JSON format.';
          CREATE ANNOTATION std::title := 'Raw data (JSON)';
      };
      CREATE INDEX ON (.raw);
      CREATE PROPERTY next: std::uuid {
          CREATE ANNOTATION std::description := 'Link on next version of this content if such one exist';
          CREATE ANNOTATION std::title := 'Next content';
      };
      CREATE PROPERTY prev: std::uuid {
          CREATE ANNOTATION std::description := 'Link on previous version of this content if such one exist';
          CREATE ANNOTATION std::title := 'Previous content';
      };
  };
  CREATE TYPE default::MessageContent EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE REQUIRED LINK content: default::Content {
          CREATE ANNOTATION std::description := 'Content of post which consist this message';
          CREATE ANNOTATION std::title := 'Content';
      };
      CREATE PROPERTY prev: std::uuid {
          CREATE ANNOTATION std::description := 'Previous version of this messageContent';
          CREATE ANNOTATION std::title := 'Previous messageContent';
      };
      CREATE PROPERTY text: std::str {
          CREATE ANNOTATION std::description := 'Message text or file caption';
          CREATE ANNOTATION std::title := 'Text (String)';
      };
      CREATE PROPERTY url: std::str {
          CREATE ANNOTATION std::description := 'URL to file in remote file storage';
          CREATE ANNOTATION std::title := 'File URL (String)';
      };
  };
  CREATE ABSTRACT TYPE base::Event {
      CREATE REQUIRED PROPERTY endAt: std::datetime;
      CREATE REQUIRED PROPERTY startAt: std::datetime;
      CREATE CONSTRAINT std::expression ON ((.startAt < .endAt));
      CREATE INDEX ON (.startAt);
      CREATE INDEX ON (.endAt);
  };
  CREATE SCALAR TYPE default::PublicationStatus EXTENDING enum<Archived, Created, Planed, Published>;
  CREATE TYPE default::Plan EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE INDEX ON (.name);
      CREATE REQUIRED PROPERTY channelId: std::uuid;
      CREATE INDEX ON (.channelId);
  };
  CREATE SCALAR TYPE default::PublicationActionOrderStatus EXTENDING enum<Archived, Created, Processed, Completed, Canceled>;
  CREATE TYPE default::Publication EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE LINK content: default::Content;
      CREATE INDEX ON (.content);
      CREATE REQUIRED LINK plan: default::Plan;
      CREATE REQUIRED PROPERTY status: default::PublicationStatus {
          SET default := (default::PublicationStatus.Created);
      };
      CREATE INDEX ON (.plan);
      CREATE INDEX ON (.status);
      CREATE PROPERTY postId: std::uuid;
      CREATE INDEX ON (.postId);
      CREATE PROPERTY channelId: std::uuid;
      CREATE INDEX ON (.channelId);
  };
  CREATE ABSTRACT TYPE default::PublicationActionOrder EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE REQUIRED LINK publication: default::Publication;
      CREATE REQUIRED PROPERTY amountId: std::uuid;
      CREATE REQUIRED PROPERTY count: std::int32 {
          SET default := 0;
      };
      CREATE REQUIRED PROPERTY status: default::PublicationActionOrderStatus {
          SET default := (default::PublicationActionOrderStatus.Created);
      };
  };
  CREATE TYPE default::PublicationActionOrderExecution EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE LINK order: default::PublicationActionOrder;
      CREATE REQUIRED PROPERTY status: default::PublicationActionOrderStatus {
          SET default := (default::PublicationActionOrderStatus.Created);
      };
      CREATE REQUIRED PROPERTY telegramAppId: std::uuid;
  };
  CREATE TYPE default::PublicationEmoji EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY emoji: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
  };
  ALTER TYPE default::PublicationActionOrder {
      CREATE MULTI LINK executions := (.<order[IS default::PublicationActionOrderExecution]);
      CREATE LINK archivedExecutions := (SELECT
          .executions
      FILTER
          (.status = default::PublicationActionOrderStatus.Archived)
      );
      CREATE LINK canceledExecutions := (SELECT
          .executions
      FILTER
          (.status = default::PublicationActionOrderStatus.Canceled)
      );
      CREATE LINK completedExecutions := (SELECT
          .executions
      FILTER
          (.status = default::PublicationActionOrderStatus.Completed)
      );
      CREATE LINK createdExecutions := (SELECT
          .executions
      FILTER
          (.status = default::PublicationActionOrderStatus.Created)
      );
      CREATE LINK processedExecutions := (SELECT
          .executions
      FILTER
          (.status = default::PublicationActionOrderStatus.Processed)
      );
      CREATE PROPERTY archivedExecutionsCount := (std::count(.archivedExecutions));
      CREATE PROPERTY canceledExecutionsCount := (std::count(.canceledExecutions));
      CREATE PROPERTY completed := ((.count <= std::count(.executions)));
      CREATE PROPERTY completedExecutionsCount := (std::count(.completedExecutions));
      CREATE PROPERTY createdExecutionsCount := (std::count(.createdExecutions));
      CREATE PROPERTY processedExecutionsCount := (std::count(.processedExecutions));
      CREATE PROPERTY totalExecutionsCount := (std::count(.executions));
  };
  CREATE TYPE default::PublicationEmojisOrder EXTENDING default::PublicationActionOrder {
      CREATE REQUIRED LINK emoji: default::PublicationEmoji;
  };
  CREATE TYPE default::PublicationJob EXTENDING base::Timestamp, base::Event, base::SoftDeleteble {
      CREATE LINK publication: default::Publication;
      CREATE INDEX ON (.publication);
      CREATE REQUIRED PROPERTY jobId: std::str;
      CREATE INDEX ON (.jobId);
  };
  CREATE TYPE default::PublicationJoinsOrder EXTENDING default::PublicationActionOrder;
  CREATE TYPE default::PublicationViewsOrder EXTENDING default::PublicationActionOrder;
  CREATE ABSTRACT TYPE base::Currency {
      CREATE REQUIRED PROPERTY name: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.name);
      CREATE REQUIRED PROPERTY symbol: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE INDEX ON (.symbol);
  };
  CREATE ABSTRACT TYPE base::Amount {
      CREATE REQUIRED LINK currency: base::Currency;
      CREATE INDEX ON (.currency);
      CREATE REQUIRED PROPERTY value: std::str;
      CREATE INDEX ON (.value);
  };
  CREATE ABSTRACT TYPE base::Creator EXTENDING base::Timestamp {
      CREATE REQUIRED PROPERTY creator: std::uuid;
      CREATE INDEX ON (.creator);
  };
  CREATE ABSTRACT TYPE base::Owner EXTENDING base::Creator {
      CREATE REQUIRED PROPERTY owner: std::uuid;
      CREATE INDEX ON (.owner);
  };
  CREATE ABSTRACT TYPE base::Enabled {
      CREATE REQUIRED PROPERTY enabled: std::bool {
          SET default := false;
      };
      CREATE INDEX ON (.enabled);
  };
  CREATE ABSTRACT TYPE base::TimestampEvent EXTENDING base::Timestamp, base::Event;
  CREATE TYPE default::PublicationChannelSetting EXTENDING base::Event {
      CREATE REQUIRED PROPERTY verifiable: std::bool {
          SET default := false;
      };
  };
  CREATE ABSTRACT TYPE base::Verified {
      CREATE REQUIRED PROPERTY verified: std::bool {
          SET default := false;
      };
      CREATE INDEX ON (.verified);
  };
  CREATE ABSTRACT TYPE default::Language {
      CREATE REQUIRED PROPERTY name: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY slug: std::str {
          CREATE CONSTRAINT std::exclusive;
      };
  };
  CREATE TYPE default::Tag {
      CREATE REQUIRED LINK language: default::Language;
      CREATE INDEX ON (.language);
      CREATE REQUIRED PROPERTY name: std::str;
      CREATE INDEX ON (.name);
      CREATE REQUIRED PROPERTY slug: std::str;
      CREATE INDEX ON (.slug);
  };
  ALTER TYPE default::Plan {
      CREATE MULTI LINK publications := (.<plan[IS default::Publication]);
      CREATE LINK archivedPublications := (SELECT
          .publications
      FILTER
          (.status = default::PublicationStatus.Archived)
      );
      CREATE PROPERTY archivedPublicationsCount := (std::count(.archivedPublications));
      CREATE LINK createdPublications := (SELECT
          .publications
      FILTER
          (.status = default::PublicationStatus.Created)
      );
      CREATE PROPERTY createdPublicationsCount := (std::count(.createdPublications));
      CREATE LINK planedPublications := (SELECT
          .publications
      FILTER
          (.status = default::PublicationStatus.Planed)
      );
      CREATE PROPERTY planedPublicationsCount := (std::count(.planedPublications));
      CREATE LINK publishedPublications := (SELECT
          .publications
      FILTER
          (.status = default::PublicationStatus.Published)
      );
      CREATE PROPERTY publishedPublicationsCount := (std::count(.publishedPublications));
      CREATE PROPERTY totalPublicationsCount := (std::count(.publications));
  };
  ALTER TYPE default::Publication {
      CREATE MULTI LINK orders := (.<publication[IS default::PublicationActionOrder]);
      CREATE LINK archivedOrders := (SELECT
          .orders
      FILTER
          (.status = default::PublicationActionOrderStatus.Archived)
      );
      CREATE PROPERTY archivedOrdersCount := (std::count(.archivedOrders));
      CREATE LINK canceledOrders := (SELECT
          .orders
      FILTER
          (.status = default::PublicationActionOrderStatus.Canceled)
      );
      CREATE PROPERTY canceledOrdersCount := (std::count(.canceledOrders));
      CREATE LINK completedOrders := (SELECT
          .orders
      FILTER
          (.status = default::PublicationActionOrderStatus.Completed)
      );
      CREATE PROPERTY completedOrdersCount := (std::count(.completedOrders));
      CREATE LINK createdOrders := (SELECT
          .orders
      FILTER
          (.status = default::PublicationActionOrderStatus.Created)
      );
      CREATE PROPERTY createdOrdersCount := (std::count(.createdOrders));
      CREATE MULTI LINK jobs := (.<publication[IS default::PublicationJob]);
      CREATE LINK processedOrders := (SELECT
          .orders
      FILTER
          (.status = default::PublicationActionOrderStatus.Processed)
      );
      CREATE PROPERTY processedOrdersCount := (std::count(.processedOrders));
      CREATE PROPERTY totalOrdersCount := (std::count(.orders));
  };
  CREATE TYPE default::PublicationChannel {
      CREATE MULTI LINK settings: default::PublicationChannelSetting {
          ON TARGET DELETE ALLOW;
      };
      CREATE MULTI LINK tags: default::Tag {
          ON TARGET DELETE ALLOW;
      };
      CREATE REQUIRED PROPERTY channel: std::uuid;
  };
  CREATE SCALAR TYPE default::Platform EXTENDING enum<Telegram>;
};
