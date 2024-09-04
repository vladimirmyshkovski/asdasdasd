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
		required account: uuid;
		required username: str {
      constraint exclusive;
    }
    required selected: bool {
      default := False
    };
    required accessHash: str {
      constraint exclusive;
    }
    required channelId: str {
      constraint exclusive;
    }
    required raw: json;

    index on (.app);
    index on (.account);
    index on (.username);
  }

  type TelegramPost extending base::Timestamp, base::SoftDeleteble {
      required channel: TelegramChannel;
      required platform: Platform;
      required url: str;
      groupedId: str;
      raw: json;
  }

  type TelegramMessage extending base::Timestamp, base::SoftDeleteble {
      required post: TelegramPost;
      required messageContentId: uuid;
      required tgId: str;
  }
}
