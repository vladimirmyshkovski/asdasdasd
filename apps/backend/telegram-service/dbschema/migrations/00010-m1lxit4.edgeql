CREATE MIGRATION m1lxit4jjv2aoabw6r3itdief4e3vidimjesq4e7mibz24n53ikwma
    ONTO m1geg2ceamw27u25mhdokxceqpsfq3rioqzbtigtasudqza63ojjha
{
  CREATE EXTENSION pgvector VERSION '0.5';
  CREATE EXTENSION pgcrypto VERSION '1.3';
  CREATE EXTENSION auth VERSION '1.0';
  CREATE EXTENSION ai VERSION '1.0';
  ALTER TYPE default::TelegramPost {
      CREATE INDEX ON (.channel);
  };
};
