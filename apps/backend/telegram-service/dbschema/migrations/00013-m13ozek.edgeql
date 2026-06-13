CREATE MIGRATION m13ozekj2gjso63w63e7roeo2wzev34qxgy4w5sdaxhwobqjcvuuia
    ONTO m1g47fsmncq7yenwijwklh4vizbp2364t75mvkvqrbw7cpyn2nvioa
{
  CREATE TYPE default::TelegramChannelInfo {
      CREATE REQUIRED LINK channel: default::TelegramChannel {
          CREATE CONSTRAINT std::exclusive;
      };
      CREATE REQUIRED PROPERTY about: std::str;
      CREATE REQUIRED PROPERTY adminsCount: std::int32;
      CREATE REQUIRED PROPERTY antispam: std::bool;
      CREATE REQUIRED PROPERTY bannedCount: std::int32;
      CREATE REQUIRED PROPERTY blocked: std::bool;
      CREATE PROPERTY channelPhoto: std::str;
      CREATE REQUIRED PROPERTY hiddenPrehistory: std::bool;
      CREATE REQUIRED PROPERTY kickedCount: std::int32;
      CREATE PROPERTY linkedChatId: std::int32;
      CREATE REQUIRED PROPERTY onlineCount: std::int32;
      CREATE REQUIRED PROPERTY participantsHidden: std::bool;
      CREATE REQUIRED PROPERTY pinnedMsgId: std::int32;
      CREATE PROPERTY unreadCount: std::int32;
  };
  ALTER TYPE default::TelegramMessage {
      CREATE REQUIRED PROPERTY pinned: std::bool {
          SET default := false;
      };
  };
};
