using extension ai;
module default {
  scalar type Platform extending enum<Telegram>;

  type TelegramApp extending base::Timestamp, base::SoftDeleteble {
		required organizationId: uuid;
		required phone: str;
    required phoneCodeHash: str;
		required apiId: str {
      constraint exclusive;
    }
		required apiHash: str {
      constraint exclusive;
    }
	  required sessionString: str;
		required password: str;
    required active: bool {
      default := False;
    }
    multi link channels := .<app[is TelegramChannel];

    index on (.organizationId);
  }

	type TelegramBot extending base::Timestamp, base::SoftDeleteble {
		required organizationId: uuid;
		required name: str;
		required token: str;

    index on (.organizationId);
	}

  type TelegramChannel extending base::Timestamp, base::SoftDeleteble {
    required app: TelegramApp;
    required organizationId := .app.organizationId;

		required username: str {
      constraint exclusive;
    }
    required selected: bool {
      default := False;
    };
    required accessHash: str {
      constraint exclusive;
    }
    required channelId: str {
      constraint exclusive;
    }
    required raw: json;

    index on (.app);
    index on (.username);
    index on (.channelId);
  }

  type TelegramChannelInfo{
    required channel: TelegramChannel {
      constraint exclusive;
    }
    required blocked: bool;
    required hiddenPrehistory: bool;
    required antispam: bool;
    required participantsHidden: bool;
    required about: str;
    required participantsCount: str;
    required adminsCount: str;
    required kickedCount: str;
    required bannedCount: str;
    required onlineCount: str;
    required unreadCount: str;
    pinnedMsgId: str;
    linkedChatId: str;
    photo: str;
  }

  type TelegramPost extending base::Timestamp, base::SoftDeleteble {
      required channel: TelegramChannel;
      required platform: Platform;
      required url: str;

      multi link messages := .<post[is TelegramMessage];
      groupedId: str;
      raw: json;

      index on (.channel);
      index on (.platform);
      index on (.url);
      index on (.groupedId);
      index on (.raw);
  }

  type TelegramMessage extending base::Timestamp, base::SoftDeleteble {
      required tgId: str;
      required post: TelegramPost;
      required messageContentId: uuid;
      required pinned: bool{
        default := False;
      }
      index on (.post);
      index on (.messageContentId);
      index on (.tgId);
  }
}
