CREATE MIGRATION m1ztnja2dhlvcphxvslfkxbpfirgcm42bwbgdbij6pzvg4kwmfceha
    ONTO m1mcexgcub5yat5qxel6koncuymife4pozeaocebr65sbxhnnaxqia
{
  ALTER TYPE base::SoftDeleteble {
      CREATE PROPERTY deletedAt: std::datetime;
  };
};
