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
    scalar type PublicationStatus extending enum<Archived, Created, Planed, Published>;

    type Content extending base::Timestamp, base::SoftDeleteble{
      required raw: json;
    }

    type Post extending base::Timestamp {
        required channel: uuid;
        required platform: Platform;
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

    type TGStatPost {
        required link post: Post;
        # required externalId: str;
        # pricePerView := .tgstatStat.viewsCount / to_float64(.price.value);
        # link tgstatInfo := .<post[is TGStatPostInfo];
        # link tgstatStat := .<post[is TGStatPostStat];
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
      link post: Post;
      link content: Content;
      required link plan: Plan;
      required status: PublicationStatus {
        default := PublicationStatus.Created;
      }
    }

    type Plan extending base::Timestamp, base::Event, base::SoftDeleteble{
      required channel: uuid;
      required name: str;
      # required startDate: datetime;
      # required endDate: datetime;
      multi link publications := .<plan[is Publication];
      # required multi link publications: Publication;
    }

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
    # abstract type TGStatPostMedia {
    #     required media_type: str;
    #     required caption: str;
    # }

    # abstract type TGStatPostInfo extending base::Timestamp {
    #     required link post: Post {
    #         constraint exclusive;
    #     };
    #     required externalId: int64;
    #     required date: int64;
    #     required views: int64;
    #     required link: str;
    #     required channel_id: int64;
    #     forwarded_from: str;
    #     required is_deleted: int16 {
    #         default := 0;
    #     }
    #     required text: str;
    #     # "id": 1002665528,
    #     # "date": 1523019187,
    #     # "views": 9736,
    #     # "link": "t.me/tg_analytics/130",
    #     # "channel_id": 53248,
    #     # "forwarded_from": null,
    #     # "is_deleted": 0,
    #     # "text": "Хотите узнать кто репостнул или поделился ссылкой на публикацию и при этом не выходить из любимого Телеграмчика — просто перешлите публикацию нашему боту @TGStat_Bot",
    #     # "media": {
    #     #     "media_type": "mediaPhoto",
    #     #     "caption": ""
    #     # }
    #     link media: TGStatPostMedia;
    # }

    # abstract type TGStatPostStatForward {
    #     required postId: int64;
    #     required postLink: str;
    #     required postDate: int64;
    #     required channelId: int64;
    # }

    # abstract type TGStatPostStatMention {

    # }

    # abstract type TGStatPostStatView {
    #     required date: str;
    #     required viewsGrowth: int64;
    # }

    # abstract type TGStatPostStat extending base::Timestamp {
    #     required link post: Post {
    #         constraint exclusive;
    #     };
    #     required viewsCount: int64;             # Количество просмотров на момент запроса
    #     required sharesCount: int64;            # Количество пересылок публикации (включая пересылки в личные сообщения)
    #     required commentsCount: int64;          # Количество комментариев к публикации
    #     required reactionsCount: int64;         # Количество реакций к публикации
    #     required forwardsCount: int64;          # Количество репостов публикации в другие каналы
    #     required mentionsCount: int64;          # Количество упоминаний публикации в других каналах по ссылке вида t.me/username/123
    #     multi link forwards: TGStatPostStatForward;      # Массив со списком репостов
    #     multi link mentions: TGStatPostStatMention;      # Массив со списком упоминаний
    #     multi link views: TGStatPostStatView;            # Массив с динамикой по росту количества просмотров (за первые 15 дней после публикации)
    # }


    # function findChannelsByTags(tags: array<uuid>) ->  PublicationChannel
    # using (
    #     select PublicationChannel {
    #       id
    #     } filter .tags in tags
    #     limit 10
    # );


    # type PublicationStat extending base::Timestamp {
    #     required link publication: Publication {
    #         constraint exclusive;
    #     }
    #     multi link views := .publication.post.tgstatStat.views;
    #     link currency := .publication.post.price.currency;
    #     viewsCount := .publication.post.tgstatStat.viewsCount;
    #     pricePerView := .publication.post.pricePerView;
    #     amount := .viewsCount * .pricePerView;
    # }

    # type Publication extending base::Timestamp {
    #     required content: uuid;
    #     required tags: array<uuid>;
    #     required text: str;

    #     link post: Post;
    #     link := .post.link;
    #     channel: uuid;
    #     publicationDate: datetime;
    #     deletionDate: datetime;
    #     link stat := .<publication[is PublicationStat]
    #     # required multi link reviews: .<publication[is Review]
    # }

    # type Review extending Timestamp, Event {
    #     required link publication: Publication;
    #     required viewsDelta: int64 {
    #         default := 0;
    #     };
    #     required viewsGrow: int64 {
    #         default := 0;
    #     };
    #     required viewsTotal: int64 {
    #         default := 0;
    #     };
    #     link amount := (
    #         .price.amount * select count(Review.publication filter .id = .id)
    #     )
    #     required price: Price;
    #     required paid: bool {
    #         default := false;
    #     }
    # }
}
