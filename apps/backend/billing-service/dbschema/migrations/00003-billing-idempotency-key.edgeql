CREATE MIGRATION m1billing-idempotency-key
    ONTO m1zkay2
{
  CREATE TYPE default::IdempotencyKey EXTENDING base::Timestamp, base::SoftDeleteble {
      CREATE REQUIRED PROPERTY organizationId: std::uuid;
      CREATE REQUIRED PROPERTY key: std::str;
      CREATE REQUIRED PROPERTY responseJson: std::str;
      CREATE REQUIRED PROPERTY expiresAt: std::datetime;
      CREATE INDEX ON (.organizationId);
      CREATE INDEX ON (.key);
      CREATE CONSTRAINT exclusive ON ((.organizationId, .key));
  };
};
