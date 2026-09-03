CREATE MIGRATION m1mkrqrc7xdnaobu36bxazzmi7idrydpdrdmxxdowfgc3ye5oufolqb
    ONTO m1orgidc7xdnaobu36bxazzmi7idrydpdrdmxxdowfgc3ye5oufolqa
{
  # T2.3 Phase 5: make organizationId required. Backfill in 00017 covered
  # all existing rows atomically. If any null rows exist (shouldn't happen),
  # gel migrate will fail with a clear error — fix manually before retry.
  ALTER TYPE default::TelegramPost {
      ALTER PROPERTY organizationId {
          SET REQUIRED := true;
      };
  };

  ALTER TYPE default::TelegramMessage {
      ALTER PROPERTY organizationId {
          SET REQUIRED := true;
      };
  };
};