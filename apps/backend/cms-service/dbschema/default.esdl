module default {
  scalar type Platform extending enum<Telegram>;
  scalar type PublicationStatus extending enum<
    Archived,
    Created,
    Planned,
    Published
  >;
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
    required amountId: uuid;
    expireAt: datetime;

    archivedExecutions := (( select .executions filter .status = PublicationActionOrderStatus.Archived ));
    createdExecutions := (( select .executions filter .status = PublicationActionOrderStatus.Created ));
    processedExecutions := (( select .executions filter .status = PublicationActionOrderStatus.Processed ));
    completedExecutions := (( select .executions filter .status = PublicationActionOrderStatus.Completed ));
    canceledExecutions := (( select .executions filter .status = PublicationActionOrderStatus.Canceled ));

    completed := .count <= count(.executions);

    totalExecutionsCount := count(.executions);
    archivedExecutionsCount := count(.archivedExecutions);
    createdExecutionsCount := count(.createdExecutions);
    processedExecutionsCount := count(.processedExecutions);
    completedExecutionsCount := count(.completedExecutions);
    canceledExecutionsCount := count(.canceledExecutions);
  }

  type PublicationActionOrderExecution extending base::Timestamp, base::Event, base::SoftDeleteble {
    required telegramAppId: uuid;
    required status: PublicationActionOrderStatus {
      default := PublicationActionOrderStatus.Created;
    }
    required order: PublicationActionOrder {
        default := (( 
          select PublicationActionOrder filter .id = std::to_uuid(std::to_bytes("a5322cd5-b1e8-4dc6-97fc-7b9c3b99047f")) 
        )); 
    };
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

  type Content extending base::Timestamp, base::SoftDeleteble {
    required versionId: str {
      default := '1';
      annotation title := 'Version Id';
      annotation description := "Version Identifier of content.";
      # annotation deprecated := 'Use version instead.';
    };
    required raw: json {
      annotation title := 'Raw data (JSON)';
      annotation description := "Raw version of content in JSON format.";
      # annotation deprecated := 'Use MessageContent instead.';
    };
    prev: uuid{
      annotation title := 'Previous content';
      annotation description := "Link on previous version of this content if such one exist";
    }
    next: uuid{
      annotation title := 'Next content';
      annotation description := "Link on next version of this content if such one exist";
    }

    index on (.versionId);
    index on (.raw);
  }

  type MessageContent extending base::Timestamp, base::SoftDeleteble {
    required content: Content{
      annotation title := 'Content';
      annotation description := "Content of post which consist this message";
    }
    text: str{
      annotation title := 'Text (String)';
      annotation description := "Message text or file caption";
    }
    url: str{
      annotation title := 'File URL (String)';
      annotation description := "URL to file in remote file storage";
    }
    prev: uuid{
      annotation title := 'Previous messageContent';
      annotation description := "Previous version of this messageContent";
    }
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

    archivedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Archived ));
    createdOrders := (( select .orders filter .status = PublicationActionOrderStatus.Created ));
    processedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Processed ));
    completedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Completed ));
    canceledOrders := (( select .orders filter .status = PublicationActionOrderStatus.Canceled ));

    totalOrdersCount := count(.orders);
    archivedOrdersCount := count(.archivedOrders);
    createdOrdersCount := count(.createdOrders);
    processedOrdersCount := count(.processedOrders);
    completedOrdersCount := count(.completedOrders);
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

    archivedPublications := (( select .publications filter .status = PublicationStatus.Archived ));
    createdPublications := (( select .publications filter .status = PublicationStatus.Created ));
    plannedPublications := (( select .publications filter .status = PublicationStatus.Planned));
    publishedPublications := (( select .publications filter .status = PublicationStatus.Published ));

    totalPublicationsCount := count(.publications);
    archivedPublicationsCount := count(.archivedPublications);
    createdPublicationsCount := count(.createdPublications);
    plannedPublicationsCount := count(.plannedPublications);
    publishedPublicationsCount := count(.publishedPublications);

    index on (.channelId);
    index on (.name);
  }
}
