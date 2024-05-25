CREATE MIGRATION m1gzsa3oafbhxhkrzio2zkq4x7uoid5hweaqgtjw3tvbzbwgsrrita
    ONTO m1ztnja2dhlvcphxvslfkxbpfirgcm42bwbgdbij6pzvg4kwmfceha
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted ALLOW SELECT;
  };
};
