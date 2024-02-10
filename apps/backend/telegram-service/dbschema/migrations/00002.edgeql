CREATE MIGRATION m1vanlqy6zr35rduovw5hoihctfbzwoeebeew7ybqykxhg4se26jzq
    ONTO m1balgbbszw5z37vhwgksqhozkeqqgkmkqus4kvhnibhxmt5nspnbq
{
  ALTER TYPE default::TelegramApp {
      DROP PROPERTY name;
  };
};
