CREATE MIGRATION m1n4yebyxcn3m256vbrjtypljnuv4gh4sj5zw2tjlzf2ozxmqgnjna
    ONTO m137wx427v4x7l33ze6e6ld6m3qnrvt6llkd5qemg7b2xxkc6vixrq
{
  ALTER TYPE default::TelegramPost EXTENDING base::SoftDeleteble LAST;
};
