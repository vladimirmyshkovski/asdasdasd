module base {
  abstract type Currency {
    required name: str {
      constraint exclusive;
    }
    required symbol: str {
      constraint exclusive;
    }

    index on (.name);
    index on (.symbol);
  }

  abstract type Amount {
    required value: str;
    required link currency: Currency;

    index on (.value);
    index on (.currency);
  }

  abstract type Verified {
    required verified: bool {
      default := false;
    }
    index on (.verified);
  }

  abstract type Enabled {
    required enabled: bool {
      default := false;
    }
    index on (.enabled);
  }

  required global enableSoftDeliting: bool { default := true };

  abstract type SoftDeleteble{
    required isDeleted: bool { default := false };
    deletedAt: datetime{
      rewrite update using (
        datetime_of_statement()
        if __subject__.isDeleted = true
        else <std::datetime>{}
      )
    }

    access policy allow_all
     allow all;
    access policy hide_deleted
     deny all
     using (.isDeleted AND global enableSoftDeliting);

    index on (.isDeleted);
    index on (.deletedAt);
  }

    abstract type Timestamp {
      required createdAt: datetime {
        readonly := true;
        default := datetime_of_statement();
        annotation title := 'Created at';
      }
      required updatedAt: datetime {
        default := datetime_of_statement();
        rewrite update using (datetime_of_statement());
      }
      index on (.createdAt);
      index on (.updatedAt);
    }

    abstract type Event {
      required startAt: datetime;
      required endAt: datetime;
      constraint expression on
          (.startAt < .endAt);

      index on (.startAt);
      index on (.endAt);
    }

    abstract type TimestampEvent extending base::Timestamp, base::Event {
        # required startAt: datetime;
        # required endAt: datetime;
        # constraint expression on
        #     (.startAt < .endAt);
    }

    abstract type Creator extending Timestamp {
      required creator: uuid;

      index on (.creator);
    }

    abstract type Owner extending Creator {
      required owner: uuid;

      index on (.owner);
    }
}
