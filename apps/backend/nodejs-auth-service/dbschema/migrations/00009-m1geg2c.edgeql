CREATE MIGRATION m1geg2ceamw27u25mhdokxceqpsfq3rioqzbtigtasudqza63ojjha
    ONTO m1gd5uxet5bdv5vdheq3vpseyzxip4pjzgdlhdutxb2iqj4mjcf5yq
{
  ALTER TYPE default::TelegramChannel {
      ALTER PROPERTY channelId {
          SET TYPE std::str USING (<std::str>.channelId);
      };
  };
};
