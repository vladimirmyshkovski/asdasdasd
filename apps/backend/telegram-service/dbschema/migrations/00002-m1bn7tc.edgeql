CREATE MIGRATION m1bn7tcrcsdct7sndji35fsqsqvzjfj2rzsmlpbv3he54mol4reweq
    ONTO m1qbs3bpjjzixz5leg4qrxkhnjfaiqbbhwykn3ciko2nm3zdqi6yuq
{
  ALTER TYPE default::TelegramApp EXTENDING base::Timestamp,
  base::SoftDeleteble LAST;
  ALTER TYPE default::TelegramChannel EXTENDING base::Timestamp,
  base::SoftDeleteble LAST;
  ALTER TYPE default::TelegramBot EXTENDING base::Timestamp,
  base::SoftDeleteble LAST;
  ALTER TYPE default::TelegramPost EXTENDING base::SoftDeleteble LAST;
};
