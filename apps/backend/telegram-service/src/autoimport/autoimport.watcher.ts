import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Api, TelegramClient, utils } from 'telegram';
import { Album, AlbumEvent } from 'telegram/events/Album';
import {
  DeletedMessage,
  DeletedMessageEvent,
} from 'telegram/events/DeletedMessage';
import {
  EditedMessage,
  EditedMessageEvent,
} from 'telegram/events/EditedMessage';
import { NewMessage, NewMessageEvent } from 'telegram/events/NewMessage';
import { TelegramClientProvider } from '../common/provider/client.provider';
import { AutoImportAppState, AutoImportChannelState } from './dto';
import { AutoImportDatabaseProvider } from './provider/autoimport.db.provider';
import { AutoImportLeaderProvider } from './provider/leader.provider';
import { AutoImportService } from './autoimport.service';

/** Only one replica of the service may watch the telegram channels. */
export const AUTO_IMPORT_LOCK_KEY = 'lock:autoimport:watcher';
/** TTL of the leader lock, refreshed by the heartbeat. */
const LOCK_TTL_SECONDS = 30;
/** How often the lock is refreshed. */
const HEARTBEAT_INTERVAL_MS = 10_000;
/** How often the watched channels are synchronized with the database. */
const WATCH_INTERVAL_MS = 30_000;

interface WatchedApp {
  app: AutoImportAppState;
  client: TelegramClient;
  newMessageHandler: (event: NewMessageEvent) => void;
  albumHandler: (event: AlbumEvent) => void;
  editedMessageHandler: (event: EditedMessageEvent) => void;
  deletedMessageHandler: (event: DeletedMessageEvent) => void;
  /** raw telegram channel id -> the channel */
  channels: Map<string, AutoImportChannelState>;
}

/**
 * Watches the telegram channels with auto-import enabled and turns every new
 * message (or album) into an import job.
 *
 * The detection is push based: the MTProto client of the application
 * receives the updates and the handler of the client enqueues the job. Only
 * the messages that are published while the watcher listens to the channel are
 * imported — the history of the channel is never read, so the messages that
 * were published before the watcher started are not imported either.
 *
 * The edits and the deletions of the imported messages are watched as well:
 * they produce a synchronization job that asks cms-service for the next
 * version of the content of the publication.
 *
 * Only one replica of the service watches the channels — the leader is
 * elected with a redis lock, otherwise the same MTProto session would be
 * opened twice and every message would be imported twice.
 */
@Injectable()
export class AutoImportWatcher implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AutoImportWatcher.name);
  private readonly watched = new Map<number, WatchedApp>();
  private watchTimer: NodeJS.Timeout | undefined;
  private heartbeatTimer: NodeJS.Timeout | undefined;

  constructor(
    private readonly database: AutoImportDatabaseProvider,
    private readonly leader: AutoImportLeaderProvider,
    private readonly clientProvider: TelegramClientProvider,
    private readonly service: AutoImportService,
  ) {}

  onModuleInit(): void {
    this.watchTimer = setInterval(() => {
      void this.tick();
    }, WATCH_INTERVAL_MS);
    this.heartbeatTimer = setInterval(() => {
      void this.heartbeat();
    }, HEARTBEAT_INTERVAL_MS);
    void this.tick();
  }

  async onModuleDestroy(): Promise<void> {
    if (this.watchTimer) clearInterval(this.watchTimer);
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    await this.stopWatching();
    await this.leader.release(AUTO_IMPORT_LOCK_KEY);
  }

  /**
   * Refreshes the leader lock. When the lock was taken over by another
   * replica the watcher stops: two watchers would open the same MTProto
   * session twice.
   */
  private async heartbeat(): Promise<void> {
    if (!this.leader.isLeader()) return;
    const refreshed = await this.leader.refresh(
      AUTO_IMPORT_LOCK_KEY,
      LOCK_TTL_SECONDS,
    );
    if (!refreshed) {
      this.logger.warn(
        'The leader lock of the auto import was taken over, the watcher stops',
      );
      await this.stopWatching();
    }
  }

  /**
   * Synchronizes the watched clients with the database: the channels of a
   * watched application are refreshed and an application whose channels are
   * no longer watched is closed.
   */
  private async tick(): Promise<void> {
    try {
      if (!this.leader.isLeader()) {
        const acquired = await this.leader.acquire(
          AUTO_IMPORT_LOCK_KEY,
          LOCK_TTL_SECONDS,
        );
        if (!acquired) return;
        this.logger.log('The replica became the leader of the auto import');
      }

      const apps = await this.database.getAutoImportApps();
      const apiIds = new Set(apps.map((app) => parseInt(app.apiId)));

      for (const app of apps) {
        await this.watchApp(app);
      }

      // The auto import was switched off for every channel of an
      // application — the client is not needed anymore.
      for (const apiId of [...this.watched.keys()]) {
        if (!apiIds.has(apiId)) {
          await this.unwatch(apiId);
        }
      }
    } catch (error) {
      this.logger.error(
        `The auto import watcher failed: ${error?.message ?? error}`,
      );
    }
  }

  /**
   * Connects the client of an application and registers the handlers of the
   * new messages. The client is kept alive: the connection of a listening
   * application is closed by the user, not by a timer.
   */
  private async watchApp(app: AutoImportAppState): Promise<void> {
    const apiId = parseInt(app.apiId);
    const existing = this.watched.get(apiId);
    if (existing) {
      existing.channels = this.buildChannelMap(app);
      existing.app = app;
      return;
    }

    const client = this.clientProvider.getClient({
      stringSession: app.sessionString,
      apiId,
      apiHash: app.apiHash,
      options: { connectionRetries: 5 },
      appId: app.id,
    });
    this.clientProvider.setManualMode(apiId, true);

    try {
      await this.clientProvider.connect(apiId);
    } catch (error) {
      this.logger.error(
        `Cannot connect the telegram client of the application ${app.id}: ${
          error?.message ?? error
        }`,
      );
      return;
    }

    const watched: WatchedApp = {
      app,
      client,
      newMessageHandler: (event: NewMessageEvent) => {
        void this.onNewMessage(watched, event);
      },
      albumHandler: (event: AlbumEvent) => {
        void this.onAlbum(watched, event);
      },
      editedMessageHandler: (event: EditedMessageEvent) => {
        void this.onMessageEdited(watched, event);
      },
      deletedMessageHandler: (event: DeletedMessageEvent) => {
        void this.onMessageDeleted(watched, event);
      },
      channels: this.buildChannelMap(app),
    };

    client.addEventHandler(watched.newMessageHandler, new NewMessage({}));
    client.addEventHandler(watched.albumHandler, new Album({}));
    client.addEventHandler(watched.editedMessageHandler, new EditedMessage({}));
    client.addEventHandler(
      watched.deletedMessageHandler,
      new DeletedMessage({}),
    );

    this.watched.set(apiId, watched);
    this.logger.log(
      `The application ${app.id} is watched for ${watched.channels.size} channel(s)`,
    );
  }

  private buildChannelMap(
    app: AutoImportAppState,
  ): Map<string, AutoImportChannelState> {
    const channels = new Map<string, AutoImportChannelState>();
    for (const channel of app.channels) {
      channels.set(channel.channelId, channel);
    }
    return channels;
  }

  /**
   * Stops watching an application: the handlers are removed and the client
   * is disconnected gracefully.
   */
  private async unwatch(apiId: number): Promise<void> {
    const watched = this.watched.get(apiId);
    if (!watched) return;
    this.watched.delete(apiId);

    try {
      watched.client.removeEventHandler(
        watched.newMessageHandler,
        new NewMessage({}),
      );
      watched.client.removeEventHandler(watched.albumHandler, new Album({}));
      watched.client.removeEventHandler(
        watched.editedMessageHandler,
        new EditedMessage({}),
      );
      watched.client.removeEventHandler(
        watched.deletedMessageHandler,
        new DeletedMessage({}),
      );
    } catch (error) {
      this.logger.warn(
        `Cannot remove the handlers of the telegram client ${apiId}: ${
          error?.message ?? error
        }`,
      );
    }

    this.clientProvider.setManualMode(apiId, false);
    await this.clientProvider.disconnect(apiId);
    this.logger.log(`The application ${watched.app.id} is not watched anymore`);
  }

  private async stopWatching(): Promise<void> {
    for (const apiId of [...this.watched.keys()]) {
      await this.unwatch(apiId);
    }
  }

  /**
   * A new message arrived. The messages of an album are ignored here — the
   * album handler takes care of the whole group.
   */
  private async onNewMessage(
    watched: WatchedApp,
    event: NewMessageEvent,
  ): Promise<void> {
    const message = event.message;
    if (!message) return;
    if (message.groupedId) return;

    await this.handleGroup(watched, [message], undefined);
  }

  /**
   * A new album arrived. The album is only imported when it is complete:
   * the ids of the messages of an album are consecutive.
   */
  private async onAlbum(watched: WatchedApp, event: AlbumEvent): Promise<void> {
    const messages = event.messages ?? [];
    if (messages.length === 0) return;

    const ids = messages.map((message) => message.id).sort((a, b) => a - b);
    if (!this.isCompleteGroup(ids)) {
      this.logger.warn(
        `The album ${messages[0]?.groupedId?.toString()} is incomplete, it is skipped`,
      );
      return;
    }

    await this.handleGroup(
      watched,
      messages,
      messages[0]?.groupedId?.toString(),
    );
  }

  /**
   * A message was edited in the channel. The content of the publication has
   * to follow: the consumer asks cms-service for the next version of the
   * content.
   */
  private async onMessageEdited(
    watched: WatchedApp,
    event: EditedMessageEvent,
  ): Promise<void> {
    const message = event.message;
    if (!message) return;

    try {
      const channel = this.findChannel(watched, message);
      if (!channel) return;

      // The time of the edit is a part of the id of the job: a message that
      // was edited twice has to be synchronized twice.
      const editedAt = message.editDate ?? Date.now();

      await this.service.enqueueSync(
        {
          channelId: channel.id,
          organizationId: watched.app.organizationId,
          editedMessageIds: [String(message.id)],
          deletedMessageIds: [],
        },
        `edit-${message.id}-${editedAt}`,
      );
    } catch (error) {
      this.logger.error(
        `Cannot enqueue the synchronization of the edited message ${message.id}: ${
          error?.message ?? error
        }`,
      );
    }
  }

  /**
   * Messages were deleted from the channel. The content of the publication has
   * to follow: the consumer asks cms-service for the next version of the
   * content.
   *
   * Telegram does not tell where a message was deleted in a private chat, so
   * only the channels (where the peer is known) are synchronized.
   */
  private async onMessageDeleted(
    watched: WatchedApp,
    event: DeletedMessageEvent,
  ): Promise<void> {
    const peer = event.peer as Api.PeerChannel | undefined;
    if (!peer || peer.className !== 'PeerChannel') return;

    const deletedMessageIds = (event.deletedIds ?? []).map((id) => String(id));
    if (deletedMessageIds.length === 0) return;

    try {
      const channel = watched.channels.get(peer.channelId.toString());
      if (!channel) return;

      await this.service.enqueueSync(
        {
          channelId: channel.id,
          organizationId: watched.app.organizationId,
          editedMessageIds: [],
          deletedMessageIds,
        },
        `del-${deletedMessageIds.join('-')}-${Date.now()}`,
      );
    } catch (error) {
      this.logger.error(
        `Cannot enqueue the synchronization of the deleted messages ${deletedMessageIds.join(
          ',',
        )}: ${error?.message ?? error}`,
      );
    }
  }

  /**
   * Enqueues the import of a group of messages.
   */
  private async handleGroup(
    watched: WatchedApp,
    messages: Api.Message[],
    groupedId: string | undefined,
  ): Promise<void> {
    try {
      const channel = this.findChannel(watched, messages[0]);
      if (!channel) return;

      const messageIds = messages.map((message) => message.id);
      const maxTgId = Math.max(...messageIds);
      if (
        channel.lastImportedTgId !== null &&
        maxTgId <= channel.lastImportedTgId
      ) {
        // The messages were imported before.
        return;
      }

      await this.service.enqueue({
        channelId: channel.id,
        organizationId: watched.app.organizationId,
        messageIds: messageIds.map((id) => String(id)),
        groupedId,
      });
    } catch (error) {
      this.logger.error(
        `Cannot enqueue the auto import of the messages ${messages
          .map((message) => message.id)
          .join(',')}: ${error?.message ?? error}`,
      );
    }
  }

  /**
   * Finds the channel of a message. The chat id of a message is marked
   * (-100… for a channel), the database keeps the raw id of the channel.
   */
  private findChannel(
    watched: WatchedApp,
    message: Api.Message | undefined,
  ): AutoImportChannelState | undefined {
    if (!message) return undefined;
    const channelId = this.resolveChannelId(message);
    if (!channelId) return undefined;
    return watched.channels.get(channelId);
  }

  private resolveChannelId(message: Api.Message): string {
    const peerId = message.peerId;
    if (peerId && peerId.className === 'PeerChannel') {
      return peerId.channelId.toString();
    }
    const chatId = message.chatId;
    if (chatId) {
      const [id] = utils.resolveId(chatId);
      return id.toString();
    }
    return '';
  }

  /**
   * A group of messages is complete when the ids are consecutive: the
   * messages of an album always have consecutive ids.
   */
  private isCompleteGroup(ids: number[]): boolean {
    if (ids.length <= 1) return true;
    const min = Math.min(...ids);
    const max = Math.max(...ids);
    return max - min + 1 === ids.length;
  }
}
