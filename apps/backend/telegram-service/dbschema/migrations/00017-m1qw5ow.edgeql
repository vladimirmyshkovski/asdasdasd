CREATE MIGRATION m1qw5ow74jiec3kn4lfwtitvqjgswz522w773bs3rd7unum2rjut6a
    ONTO m1n4yebyxcn3m256vbrjtypljnuv4gh4sj5zw2tjlzf2ozxmqgnjna
{
  ALTER TYPE default::TelegramPost DROP EXTENDING base::SoftDeleteble;
};
