using extension ai;
module default {
  scalar type Platform extending enum<Telegram>;

  type TelegramApp extending base::Timestamp, base::SoftDeleteble {
		required organizationId: uuid;
		required phone: str;
    required phoneCodeHash: str;
		required apiId: str {
      constraint exclusive;
    }
		required apiHash: str {
      constraint exclusive;
    }
	  required sessionString: str;
		required password: str;
    required active: bool {
      default := False;
    }
    multi link channels := .<app[is TelegramChannel];

    index on (.organizationId);
  }

	type TelegramBot extending base::Timestamp, base::SoftDeleteble {
		required organizationId: uuid;
		required name: str;
		required token: str;

    index on (.organizationId);
	}

  type TelegramChannel extending base::Timestamp, base::SoftDeleteble {
    required app: TelegramApp;
    required organizationId := .app.organizationId;

		required username: str {
      constraint exclusive;
    }
    required selected: bool {
      default := False;
    };
    required accessHash: str {
      constraint exclusive;
    }
    required channelId: str {
      constraint exclusive;
    }
    required raw: json;
    # Auto-import: every new message (or album) of this channel is turned
    # into a publication in cms-service.
    autoImportEnabled: bool {
      default := False;
    };
    # Watermark: the highest telegram message id that was already imported.
    # Used to catch up after a downtime and to skip old messages.
    lastImportedTgId: int64;

    index on (.app);
    index on (.username);
    index on (.channelId);
  }

  type TelegramChannelInfo{
    required channel: TelegramChannel {
      constraint exclusive;
    }
    required blocked: bool;
    required hiddenPrehistory: bool;
    required antispam: bool;
    required participantsHidden: bool;
    required about: str;
    required participantsCount: str;
    required adminsCount: str;
    required kickedCount: str;
    required bannedCount: str;
    required onlineCount: str;
    required unreadCount: str;
    pinnedMsgId: str;
    linkedChatId: str;
    photo: str;
  }

  type TelegramPost extending base::Timestamp, base::SoftDeleteble {
      required channel: TelegramChannel;
      required platform: Platform;
      required url: str;

      multi link messages := .<post[is TelegramMessage];
      groupedId: str;
      raw: json;
      # T2.3 Phase 5: now required (was optional in 00017, backfilled atomically).
      required organizationId: uuid;

      index on (.channel);
      index on (.platform);
      index on (.url);
      index on (.groupedId);
      index on (.raw);
      index on (.organizationId);
  }

  type TelegramMessage extending base::Timestamp, base::SoftDeleteble {
      required tgId: str;
      required post: TelegramPost;
      required messageContentId: uuid;
      required pinned: bool{
        default := False;
      }
      # T2.3 Phase 5: now required (was optional in 00017, backfilled atomically).
      required organizationId: uuid;
      index on (.post);
      index on (.messageContentId);
      index on (.tgId);
      index on (.organizationId);
  }

  # AuditLog (Task #41.2)
  scalar type AuditAction extending enum<
    TelegramAppCreate,
    TelegramAppDelete,
    TelegramAppSignIn,
    TelegramBotCreate,
    TelegramBotDelete,
    TelegramChannelCreate,
    TelegramChannelDelete,
    TelegramPostCreate,
    TelegramPostDelete,
    TelegramMessageSend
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
    link telegramApp -> TelegramApp {
      on target delete allow;
    };
    link telegramChannel -> TelegramChannel {
      on target delete allow;
    };
    property metadata: json;
    required property createdAt: datetime {
      default := std::datetime_current();
    };

    index on (.action);
    index on (.telegramApp);
    index on (.telegramChannel);
    index on (.createdAt);
  }
}
