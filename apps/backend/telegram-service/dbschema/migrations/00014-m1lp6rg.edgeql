CREATE MIGRATION m1lp6rggyh5i6bmq4g7jy3o7jhdeipelsptc2lbdb5twso2fbygbsa
    ONTO m13ozekj2gjso63w63e7roeo2wzev34qxgy4w5sdaxhwobqjcvuuia
{
  ALTER TYPE default::TelegramChannelInfo {
      ALTER PROPERTY adminsCount {
          SET TYPE std::str USING (<std::str>.adminsCount);
      };
      ALTER PROPERTY bannedCount {
          SET TYPE std::str USING (<std::str>.bannedCount);
      };
  };
  ALTER TYPE default::TelegramChannelInfo {
      ALTER PROPERTY channelPhoto {
          RENAME TO photo;
      };
      ALTER PROPERTY kickedCount {
          SET TYPE std::str USING (<std::str>.kickedCount);
      };
      ALTER PROPERTY linkedChatId {
          SET TYPE std::str USING (<std::str>.linkedChatId);
      };
      ALTER PROPERTY onlineCount {
          SET TYPE std::str USING (<std::str>.onlineCount);
      };
  };
  ALTER TYPE default::TelegramChannelInfo {
      CREATE REQUIRED PROPERTY participantsCount: std::str {
          SET REQUIRED USING (<std::str>{});
      };
      ALTER PROPERTY pinnedMsgId {
          RESET OPTIONALITY;
          SET TYPE std::str USING (<std::str>.pinnedMsgId);
      };
      ALTER PROPERTY unreadCount {
          SET REQUIRED USING (<std::int32>{});
          SET TYPE std::str USING (<std::str>.unreadCount);
      };
  };
};
