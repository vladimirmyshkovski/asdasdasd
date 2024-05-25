CREATE MIGRATION m1jlquifxekamg6alaakosqinqutxuxpccdrvmvl42avhswgo536hq
    ONTO m1iv2zkld36wyvzasxreiwzmrapf5nae6ngu27wkhkflvebwi2j2va
{
  ALTER TYPE base::SoftDeleteble {
      DROP ACCESS POLICY _start;
  };
};
