CREATE MIGRATION m1l3ykgdqh3p5uc6ktchww3kekixsya5f7kjvkqr3fbiyb6clcfvga
    ONTO m1oqfoolvjnue6jouapqutoeih7y2caoscnguzrhjjdaakx7itud7q
{
  ALTER TYPE auth::Organization {
      CREATE REQUIRED PROPERTY deleted: std::bool {
          SET default := false;
      };
  };
};
