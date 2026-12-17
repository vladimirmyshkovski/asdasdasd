/**
 * Payload of an auto-import job.
 *
 * The job is created by the watcher when a new message (or album) of a
 * channel with auto-import enabled appears, and processed by the consumer
 * that asks cms-service to create the publication.
 */
export interface AutoImportJobPayload {
  /** uuid of the channel in the telegram-service database */
  channelId: string;
  /** tenant scope of the channel */
  organizationId: string;
  /** telegram message ids of the group (one id for a plain message) */
  messageIds: string[];
  /** set for albums */
  groupedId?: string;
  /** name of the plan that is created together with the publication */
  planName?: string;
}

/**
 * Payload of a synchronization job of the auto-import.
 *
 * The job is created by the watcher when a message of a channel with
 * auto-import enabled was edited or deleted, and processed by the consumer
 * that asks cms-service to create the next version of the content of the
 * publication.
 */
export interface AutoImportSyncJobPayload {
  /** uuid of the channel in the telegram-service database */
  channelId: string;
  /** tenant scope of the channel */
  organizationId: string;
  /** telegram message ids that were edited in the channel */
  editedMessageIds: string[];
  /** telegram message ids that were deleted from the channel */
  deletedMessageIds: string[];
}

/**
 * A channel with auto-import enabled.
 */
export interface AutoImportChannelState {
  /** uuid of the channel in the telegram-service database */
  id: string;
  username: string;
  /** raw telegram channel id (without the -100 prefix) */
  channelId: string;
  accessHash: string;
  /** watermark: the highest telegram message id that was already imported */
  lastImportedTgId: number | null;
}

/**
 * A telegram application that owns at least one channel with auto-import
 * enabled.
 */
export interface AutoImportAppState {
  id: string;
  organizationId: string;
  apiId: string;
  apiHash: string;
  sessionString: string;
  channels: AutoImportChannelState[];
}
