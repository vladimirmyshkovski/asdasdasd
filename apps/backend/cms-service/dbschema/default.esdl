module default {
    scalar type Platform extending enum<Telegram>;
    scalar type PublicationStatus extending enum<Archived, Created, Planed, Published>;

    abstract type Language {
      required slug: str {
        constraint exclusive;
      }
      required name: str {
        constraint exclusive;
      }
    }

    type Tag {
      required slug: str;
      required name: str;
      required language: Language;
    }

    type Content extending base::Timestamp, base::SoftDeleteble{
      required versionId: str {
        default := '1'
      };
      required raw: json;
    }

    type PublicationChannelSetting extending base::Event {
      # required date: datetime;
      required verifiable: bool {
        default := false;
      }
    }

    type PublicationChannel {
      required channel: uuid;
      multi link settings: PublicationChannelSetting {
          on target delete allow;
      }
      multi link tags: Tag {
          on target delete allow;
      }
    }

    type Publication extending base::Timestamp, base::Event, base::SoftDeleteble {
      channel: uuid;
      postId: uuid;
      link content: Content;
      required link plan: Plan;
      required status: PublicationStatus {
        default := PublicationStatus.Created;
      }
      multi link jobs := .<publication[is PublicationJob];
    }

    type PublicationJob extending base::Timestamp, base::Event, base::SoftDeleteble {
      link publication: Publication;
      required jobId: str;
      # required startDate: datetime {
      #       default := datetime_of_statement();
      #   }
      # required endDate: datetime {
      #       default := datetime_of_statement();
      #   }
    }

    type Plan extending base::Timestamp, base::Event, base::SoftDeleteble{
      required channel: uuid;
      required name: str;
      required startDate: datetime {
            default := datetime_of_statement();
        }
      required endDate: datetime {
            default := datetime_of_statement();
        }
      multi link publications := .<plan[is Publication];
    }
}
