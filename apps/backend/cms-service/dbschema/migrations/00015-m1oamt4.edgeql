CREATE MIGRATION m1oamt4bgqu25ajjhtspqi5bjox6sb7krs2b55zqehhht7ktxrszbq
    ONTO m1d4vyckncjbnsixutjof7f4frpmt6gmsxrmfsuvsgiwkqtszqgdjq
{
  ALTER TYPE default::Publication {
      CREATE PROPERTY autoImported: std::bool {
          SET default := false;
      };
  };
};
