using extension ai;
module default {
  scalar type Platform extending enum<Telegram>;

  type TelegramApp extending base::Timestamp, base::SoftDeleteble {
		required account: uuid;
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

    index on (.account);
  }

	type TelegramBot extending base::Timestamp, base::SoftDeleteble {
		required account: uuid;
		required name: str;
		required token: str;

    index on (.account);
	}

  type TelegramChannel extending base::Timestamp, base::SoftDeleteble {
    required app: TelegramApp;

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

    account := ((select TelegramApp filter .id = TelegramChannel.app.id)).account;

    index on (.app);
    index on (.username);
    index on (.channelId);
  }

  type TelegramPost extending base::Timestamp, base::SoftDeleteble {
      required channel: TelegramChannel;
      required platform: Platform;
      required url: str;

      groupedId: str;
      raw: json;

      index on (.channel);
      index on (.platform);
      index on (.url);
      index on (.groupedId);
      index on (.raw);
  }

  type TelegramMessage extending base::Timestamp, base::SoftDeleteble {
      required post: TelegramPost;
      required messageContentId: uuid;
      required tgId: str;

      index on (.post);
      index on (.messageContentId);
      index on (.tgId);
  }
}
