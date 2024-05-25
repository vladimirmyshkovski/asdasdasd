CREATE MIGRATION m1b2ulslmxp2lr25c7zhwdtwajps5bm3jrmwmuitxe4cz33ydgns6q
    ONTO m1lxit4jjv2aoabw6r3itdief4e3vidimjesq4e7mibz24n53ikwma
{
  CREATE SCALAR TYPE base::Platform EXTENDING enum<Telegram>;
  DROP EXTENSION ai;
  DROP EXTENSION auth;
  DROP EXTENSION pgcrypto;
  DROP EXTENSION pgvector;
};
