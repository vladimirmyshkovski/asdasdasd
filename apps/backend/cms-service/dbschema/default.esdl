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

    type Post extending base::Timestamp {
        # required link publication: Publication;
        required platform: Platform;
        required channel: uuid;
        required url: str;

        raw: json;
        # required externalId: str;
        # required platform: Platform;
        # required link: str;
        # required link price: base::Amount;
        # pricePerView := .tgstatStat.viewsCount / to_float64(.price.value);
        # link tgstatInfo := .<post[is TGStatPostInfo];
        # link tgstatStat := .<post[is TGStatPostStat];
        multi link tags: Tag;
        # multi link publications := .<post[is Publication];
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
      # link post: Post;
      link content: Content;
      required link plan: Plan;
      required status: PublicationStatus {
        default := PublicationStatus.Created;
      }
      multi link jobs := .<publication[is PublicationJob];
    }

    type PublicationJob extending base::Timestamp, base::Event, base::SoftDeleteble {
      link publication: Publication;
      required jobId: uuid;
      required startDate: datetime;
      required endDate: datetime;
    }

    type Plan extending base::Timestamp, base::Event, base::SoftDeleteble{
      required channel: uuid;
      required name: str;
      required startDate: datetime;
      required endDate: datetime;
      multi link publications := .<plan[is Publication];
    }
}
