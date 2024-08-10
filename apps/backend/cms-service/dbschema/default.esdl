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

    index on (.slug);
    index on (.name);
    index on (.language);
  }

  type Content extending base::Timestamp, base::SoftDeleteble{
    required versionId: str {
      default := '1';
      annotation title := 'Version Id';
      annotation description := "Version Identifier of content.";
      # annotation deprecated := 'Use version instead.';
    };
    required raw: json;

    index on (.versionId);
    index on (.raw);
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
    channelId: uuid;
    postId: uuid;
    link content: Content;
    required link plan: Plan;
    required status: PublicationStatus {
      default := PublicationStatus.Created;
    }
    multi link jobs := .<publication[is PublicationJob];

    index on (.channelId);
    index on (.postId);
    index on (.status);

    index on (.content);
    index on (.plan);
  }

  type PublicationJob extending base::Timestamp, base::Event, base::SoftDeleteble {
    link publication: Publication;
    required jobId: str;

    index on (.publication);
    index on (.jobId);
  }

  type Plan extending base::Timestamp, base::Event, base::SoftDeleteble {
    required channelId: uuid;
    required name: str;
    multi link publications := .<plan[is Publication];

    index on (.channelId);
    index on (.name);
  }
}
