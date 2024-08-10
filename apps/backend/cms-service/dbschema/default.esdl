module default {
  scalar type Platform extending enum<Telegram>;
  scalar type PublicationStatus extending enum<Archived, Created, Planed, Published>;
  scalar type PublicationActionOrderStatus extending enum<
    Archived,
    Created,
    Processed,
    Completed,
    Canceled
  >;

  abstract type Language {
    required slug: str {
      constraint exclusive;
    }
    required name: str {
      constraint exclusive;
    }
  }

  abstract type PublicationActionOrder extending base::Timestamp, base::Event, base::SoftDeleteble {
    required publication: Publication;
    required status: PublicationActionOrderStatus {
      default := PublicationActionOrderStatus.Created;
    }
    multi executions := .<order[is PublicationActionOrderExecution];
    required count: int32 {
      default := 0;
    };

    completed := .count <= count(.executions);
    totalExecutionsCount := count(.executions);
    archivedExecutionsCount := count(.executions filter .status = PublicationActionOrderStatus.Archived);
    createdExecutionsCount := count(.executions filter .status = PublicationActionOrderStatus.Created);
    processedExecutionsCount := count(.executions filter .status = PublicationActionOrderStatus.Processed);
    completedExecutionsCount := count(.executions filter .status = PublicationActionOrderStatus.Completed);
    canceledExecutionsCount := count(.executions filter .status = PublicationActionOrderStatus.Canceled);
  }

  type PublicationActionOrderExecution extending base::Timestamp, base::Event, base::SoftDeleteble {
    required telegramAppId: uuid;
    required status: PublicationActionOrderStatus {
      default := PublicationActionOrderStatus.Created;
    }
    required order: PublicationActionOrder;
  }

  type PublicationEmoji extending base::Timestamp, base::SoftDeleteble {
    required emoji: str {
      constraint exclusive;
    };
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
    required raw: json {
      annotation title := 'Raw data (JSON)';
      annotation description := "Raw version of content in JSON format.";
    };

    index on (.versionId);
    index on (.raw);
  }

  type PublicationChannelSetting extending base::Event {
    # required date: datetime;
    required verifiable: bool {
      default := false;
    }
  }

  type PublicationJob extending base::Timestamp, base::Event, base::SoftDeleteble {
    publication: Publication;
    required jobId: str;

    index on (.publication);
    index on (.jobId);
  }

  type PublicationChannel {
    required channel: uuid;
    multi settings: PublicationChannelSetting {
        on target delete allow;
    }
    multi tags: Tag {
        on target delete allow;
    }
  }

  type PublicationJoinsOrder extending PublicationActionOrder {}
  type PublicationViewsOrder extending PublicationActionOrder {}
  type PublicationEmojisOrder extending PublicationActionOrder {
    required emoji: PublicationEmoji;
  }

  type Publication extending base::Timestamp, base::Event, base::SoftDeleteble {
    channelId: uuid;
    postId: uuid;
    content: Content;
    required plan: Plan;
    required status: PublicationStatus {
      default := PublicationStatus.Created;
    }
    multi jobs := .<publication[is PublicationJob];
    multi orders := .<publication[is PublicationActionOrder];

    totalOrdersCount := count(.orders);
    archivedOrdersCount := count(.orders filter .status = PublicationActionOrderStatus.Archived);
    createdOrdersCount := count(.orders filter .status = PublicationActionOrderStatus.Created);
    processedOrdersCount := count(.orders filter .status = PublicationActionOrderStatus.Processed);
    completedOrdersCount := count(.orders filter .status = PublicationActionOrderStatus.Completed);
    canceledOrdersCount := count(.orders filter .status = PublicationActionOrderStatus.Canceled);

    index on (.channelId);
    index on (.postId);
    index on (.status);

    index on (.content);
    index on (.plan);
  }

  type Plan extending base::Timestamp, base::Event, base::SoftDeleteble {
    required channelId: uuid;
    required name: str;
    multi publications := .<plan[is Publication];

    totalPublicationsCount := count(.publications);
    archivedPublicationsCount := count(.publications filter .status = PublicationStatus.Archived);
    createdPublicationsCount := count(.publications filter .status = PublicationStatus.Created);
    plannedPublicationsCount := count(.publications filter .status = PublicationStatus.Planed);
    publishedPublicationsCount := count(.publications filter .status = PublicationStatus.Published);


    index on (.channelId);
    index on (.name);
  }
}
