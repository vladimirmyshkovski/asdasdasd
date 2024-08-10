CREATE MIGRATION m1uczjqk76f766by7ulqxzeapuajb7nak6dcoitcyghyojmyjsa57q
    ONTO m15ydsoczyoa2wjwt4bylemvxixnasqwd5uccx3qhnnxyajvz2pukq
{
  ALTER TYPE default::PublicationEmoji {
      ALTER PROPERTY emoji {
          CREATE CONSTRAINT std::exclusive;
      };
  };
};
