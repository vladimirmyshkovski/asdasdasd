module base {
    scalar type Platform extending enum<Telegram>;
    abstract type Currency {
        required name: str {
          constraint exclusive;
        }
        required symbol: str {
          constraint exclusive;
        }
    }

    abstract type Amount {
        required value: int32;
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
