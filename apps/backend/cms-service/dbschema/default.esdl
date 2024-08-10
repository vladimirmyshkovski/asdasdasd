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

    archivedExecutions := (( select .executions filter .status = PublicationActionOrderStatus.Archived ));
    archivedExecutionsCount := count(.archivedExecutions);

    createdExecutions := (( select .executions filter .status = PublicationActionOrderStatus.Created ));
    createdExecutionsCount := count(.createdExecutions);

    processedExecutions := (( select .executions filter .status = PublicationActionOrderStatus.Processed ));
    processedExecutionsCount := count(.processedExecutions);

    completedExecutions := (( select .executions filter .status = PublicationActionOrderStatus.Completed ));
    completedExecutionsCount := count(.completedExecutions);

    canceledExecutions := (( select .executions filter .status = PublicationActionOrderStatus.Canceled ));
    canceledExecutionsCount := count(.canceledExecutions);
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

    archivedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Archived ));
    archivedOrdersCount := count(.archivedOrders);

    createdOrders := (( select .orders filter .status = PublicationActionOrderStatus.Created ));
    createdOrdersCount := count(.createdOrders);

    processedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Processed ));
    processedOrdersCount := count(.processedOrders);

    completedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Completed ));
    completedOrdersCount := count(.completedOrders);

    canceledOrders := (( select .orders filter .status = PublicationActionOrderStatus.Canceled ));
    canceledOrdersCount := count(.canceledOrders );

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

    archivedPublications := (( select .publications filter .status = PublicationStatus.Archived ));
    archivedPublicationsCount := count(.archivedPublications);

    createdPublications := (( select .publications filter .status = PublicationStatus.Created ));
    createdPublicationsCount := count(.createdPublications);

    plannedPublications := count(.publications filter .status = PublicationStatus.Planed);
    plannedPublicationsCount := count(.plannedPublications);

    publishedPublications := (( select .publications filter .status = PublicationStatus.Published ));
    publishedPublicationsCount := count(.publishedPublications);

    index on (.channelId);
    index on (.name);
  }
}
