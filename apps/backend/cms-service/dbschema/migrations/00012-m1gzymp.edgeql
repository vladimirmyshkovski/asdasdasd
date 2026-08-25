CREATE MIGRATION m1gzymp7355el4dkchudqprlyzh7q44oun6tmkyda7yoqglihskdpq
    ONTO m1emvft53u4gxvy37xnkr6ti5kdljwbnzkgr2j2snezwtuarq457oq
{
  CREATE SCALAR TYPE default::AuditAction EXTENDING enum<PublicationCreate, PublicationUpdate, PublicationDelete, PublicationRestore, PublicationPublish, PublicationUnpublish, PublicationResend, FromTgMessagesToPublication, PlanCreate, PlanUpdate, PlanDelete, ContentCreate, ContentUpdate, ContentDelete>;
  CREATE TYPE default::AuditLogEntry {
      CREATE REQUIRED PROPERTY action: default::AuditAction;
      CREATE INDEX ON (.action);
      CREATE REQUIRED PROPERTY createdAt: std::datetime {
          SET default := (std::datetime_current());
      };
      CREATE INDEX ON (.createdAt);
      CREATE LINK publication: default::Publication {
          ON TARGET DELETE ALLOW;
      };
      CREATE INDEX ON (.publication);
      CREATE PROPERTY actorId: std::str {
          CREATE CONSTRAINT std::max_len_value(128);
      };
      CREATE PROPERTY actorPlatform: std::str {
          CREATE CONSTRAINT std::max_len_value(32);
      };
      CREATE PROPERTY metadata: std::json;
      CREATE REQUIRED PROPERTY resourceId: std::uuid;
      CREATE REQUIRED PROPERTY resourceType: std::str {
          CREATE CONSTRAINT std::max_len_value(64);
      };
  };
};
