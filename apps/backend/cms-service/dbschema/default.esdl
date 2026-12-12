module default {
  scalar type Platform extending enum<Telegram, YouTube> {
    annotation title := 'Content Platform';
    annotation description := 'The platform this content is associated with (e.g. Telegram, YouTube)';
  }


  type Channel {
    required platform: Platform;
    required channelId: uuid;
    constraint exclusive on ((.platform, .channelId));
    annotation title := 'Channel';
    annotation description := 'A platform-specific channel identified by platform type and channel ID';
  }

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
    # Client-supplied key: a retried create returns the existing order
    # instead of charging again. Must be a UUID: uniqueness is platform-wide,
    # while lookups are scoped to the caller's organization.
    idempotencyKey: str {
      constraint exclusive;
    };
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
    annotation title := 'Publication Action Order Execution';
    annotation description := 'An individual execution record for a publication action order. Each execution tracks which actor (platform + ID) performed or will perform the action.';
    actor: tuple<platform: Platform, actorId: uuid>;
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
    annotation title := 'Content';
    annotation description := 'Versioned content entity. Every version owns an ordered album of MessageContent entries linked through the messages link.';
    required organizationId: uuid;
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

    multi messages: MessageContent {
      position: int64 {
        annotation title := 'Position';
        annotation description := "Order of the message inside the album of this content version";
      };
      on target delete allow;
    };

    index on (.versionId);
    index on (.raw);
    index on (.organizationId);
  }

  type MessageContent extending base::Timestamp, base::SoftDeleteble{
    annotation title := 'Message Content';
    annotation description := 'Immutable generation of a single message. Rows are shared between content versions, so an unchanged message keeps the same id in every version that contains it.';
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

  type PublicationJob extending base::Timestamp, base::Event, base::SoftDeleteble {
    annotation title := 'Publication Job';
    annotation description := 'A scheduled or background job associated with a publication (e.g. publishing, archiving).';
    publication: Publication;
    required jobId: str;

    index on (.publication);
    index on (.jobId);
  }

  type PublicationJoinsOrder extending PublicationActionOrder {}
  type PublicationViewsOrder extending PublicationActionOrder {}
  type PublicationEmojisOrder extending PublicationActionOrder {
    required emoji: PublicationEmoji;
  }

  type Publication extending base::Timestamp, base::Event, base::SoftDeleteble {
    required organizationId: uuid;
    channelId: uuid;
    postId: uuid;
    content: Content;
    required plan: Plan;
    required status: PublicationStatus {
      default := PublicationStatus.Created;
    }
    # True for publications created by the telegram auto-import: a new message
    # (or album) of a channel produced this publication.
    autoImported: bool {
      default := False;
    };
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
    index on (.organizationId);
  }

  type Plan extending base::Timestamp, base::Event, base::SoftDeleteble {
    required organizationId: uuid;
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
    index on (.organizationId);
  }

  # AuditLog (Task #41.1)
  scalar type AuditAction extending enum<
    PublicationCreate,
    PublicationUpdate,
    PublicationDelete,
    PublicationRestore,
    PublicationPublish,
    PublicationUnpublish,
    PublicationResend,
    FromTgMessagesToPublication,
    PlanCreate,
    PlanUpdate,
    PlanDelete,
    ContentCreate,
    ContentUpdate,
    ContentDelete
  >;

  type AuditLogEntry {
    property actorId: str {
      constraint max_len_value(128);
    };
    property actorPlatform: str {
      constraint max_len_value(32);
    };
    required property action -> AuditAction;
    required property resourceType: str {
      constraint max_len_value(64);
    };
    required property resourceId: uuid;
    link publication -> Publication {
      on target delete allow;
    };
    property metadata: json;
    required property createdAt: datetime {
      default := std::datetime_current();
    };

    index on (.action);
    index on (.publication);
    index on (.createdAt);
  }
}
