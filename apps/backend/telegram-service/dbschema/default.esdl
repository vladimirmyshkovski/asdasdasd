module base {
    abstract type Currency {
        required name: str;
        required symbol: str;
    }

    abstract type Amount {
        required value: str;
        required link currency: Currency;
    }

    abstract type Verified {
        required verified: bool {
            default := false;
        }
    }

    abstract type Enabled {
        required enabled: bool {
            default := false;
        }
    }

    required global enableSoftDeliting: bool { default := true };

    abstract type SoftDeleteble{
      required isDeleted: bool { default := false };
      deletedAt: datetime;

      access policy allow_all
       allow all;
      access policy hide_deleted
       deny all
       using (.isDeleted AND global enableSoftDeliting);
    }

    abstract type Timestamp {
        required createdAt: datetime {
            readonly := true;
            default := datetime_of_statement();
        }
        required updatedAt: datetime {
            default := datetime_of_statement();
            rewrite update using (datetime_of_statement());
        }
    }

    abstract type Event {
        required startAt: datetime;
        required endAt: datetime;
        constraint expression on
            (.startAt < .endAt);
    }

    abstract type TimestampEvent extending base::Timestamp, base::Event {
        # required startAt: datetime;
        # required endAt: datetime;
        # constraint expression on
        #     (.startAt < .endAt);
    }

    abstract type Creator extending Timestamp {
        required creator: uuid;
    }

    abstract type Owner extending Creator {
        required owner: uuid;
    }
}

module default {
  scalar type Platform extending enum<Telegram>;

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
    # # annotation  title := "Telegram Bot"
    # # annotation  description := ""

		required account: uuid {
      # # annotation  title := "Account field"
      # # annotation  description := "Field indicating the owner (AuthService / Account)"
    }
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

    required channelId: int64 {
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
      required platform: Platform;
      required url: str;
      raw: json;
  }
}
