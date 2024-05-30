module telegram {
  # scalar type TelegramAppStatus extending enum<Unverified, Verified>;

  type TelegramApp {
    # # annotation  title := "Telegram App";
    # # annotation  description := "";

		required account: uuid {
      # # annotation  title := "Account field"
      # # annotation  description := "Field indicating the owner (AuthService / Account)"
    }
		# required name: str;
		required phone: str;
    required phoneCodeHash: str;
		required apiId: int64 {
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

    multi link channels := .<apps[is TelegramChannel];

    index on (.account) {
      # # annotation  description := 'Indexing all apps by account.';
    };
  }

	type TelegramBot {
		required account: uuid;
		required name: str;
		required token: str;

    index on (.account) {
      # # annotation  description := 'Indexing all bots by account.';
    };
	}

  type TelegramChannel {
    # annotation  title := "Telegram Channel"
    # annotation  description := ""

		required account: uuid {
      # annotation  title := "Account field"
      # annotation  description := "Field indicating the owner (AuthService / Account)"
    }

		required username: str {
      constraint exclusive;

      # annotation  title := "Username field"
      # annotation  description := "A field that participates in a public link, for example: https://t.me/${username}"
    }
    required selected: bool {
      default := False

      # annotation  title := "Selected field"
      # annotation  description := "The field responsible for displaying in the interface, as well as for control by the creator"
    };

    required accessHash: str {
      constraint exclusive;
    }

    required channelId: str {
      constraint exclusive;
    }

    required raw: json;
    multi link apps: TelegramApp;

    index on (.account) {
      # annotation  description := 'Indexing all channels by account.';
    };
    index on (.username) {
      # annotation  description := 'Indexing all channels by username.';
    };
  }

  type TelegramPost extending base::Timestamp {
      required channel: uuid;
      required platform: base::Platform;
      required url: str;
      raw: json;

      index on (.channel) {
        # annotation  description := 'Indexing all channels by account.';
      };
  }
}
