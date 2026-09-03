CREATE MIGRATION m1wzqkrg3fdx6uahwyliyx7j7n6ogtmyvtxalqkwlvfcnebnnc3gkq
    ONTO m1hdnvbowhxpnv2csmbtmfor4ictlwph4uhsli7nmyvfklqhzpotnq
{
  # T2.3 Phase 5: make organizationId required. Backfill in 00017 covered
  # all existing rows atomically. If any null rows exist (shouldn't happen),
  # gel migrate will fail with a clear error — fix manually before retry.
  ALTER TYPE default::TelegramPost {
      ALTER PROPERTY organizationId {
          SET REQUIRED;
      };
  };

  ALTER TYPE default::TelegramMessage {
      ALTER PROPERTY organizationId {
          SET REQUIRED;
      };
  };
};