import { Process, Processor } from '@nestjs/bull';
import { Injectable, Logger } from '@nestjs/common';
import { Job } from 'bull';
import { AutoImportJobPayload, AutoImportSyncJobPayload } from './dto';
import {
  AUTO_IMPORT_JOB,
  AUTO_IMPORT_QUEUE,
  AUTO_IMPORT_SYNC_JOB,
} from './autoimport.service';
import { AutoImportDatabaseProvider } from './provider/autoimport.db.provider';
import { CmsPublicationGrpcProvider } from './provider/cms.grpc.provider';
import { TelegramPostDatabaseProvider } from '../post/provider';

/** The state of the messages of a post that was changed in the channel. */
interface PostSyncState {
  /** the messages that were edited in the channel */
  edited: Set<string>;
  /** the messages that were deleted from the channel */
  deleted: Set<string>;
}

/**
 * Processes the import jobs of the auto-import.
 *
 * The job asks cms-service to create a publication for the messages and
 * moves the watermark of the channel forward — the watermark is only moved
 * after a successful import, so a failed import is retried by bull and the
 * messages are not lost.
 *
 * The synchronization job is the second kind of job: it asks cms-service for
 * the next version of the content of a publication whose messages were edited
 * or deleted in the channel. Nothing is deleted in cms-service — the version
 * of the content keeps the history of the album.
 */
@Processor(AUTO_IMPORT_QUEUE)
@Injectable()
export class AutoImportConsumer {
  private readonly logger = new Logger(AutoImportConsumer.name);

  constructor(
    private readonly cms: CmsPublicationGrpcProvider,
    private readonly database: AutoImportDatabaseProvider,
    private readonly posts: TelegramPostDatabaseProvider,
  ) {}

  @Process(AUTO_IMPORT_JOB)
  async import(job: Job<AutoImportJobPayload>) {
    const { channelId, organizationId, messageIds, groupedId, planName } =
      job.data;

    const response = await this.cms.autoImportTelegramMessages({
      channelId,
      messageIds,
      groupedId,
      planName,
      organizationId,
    });

    if (response.error) {
      throw new Error(
        response.error.message ?? 'The auto import of the messages failed',
      );
    }

    const lastImportedTgId = Math.max(
      ...messageIds.map((messageId) => Number(messageId)),
    );
    await this.database.setChannelLastImportedTgId({
      id: channelId,
      organizationId,
      lastImportedTgId,
    });

    this.logger.log(
      `Imported the messages ${messageIds.join(',')} of channel ${channelId} into the publication ${response.success?.publicationId}`,
    );

    return response.success;
  }

  /**
   * Processes the synchronization of the messages that were edited or deleted
   * in the channel.
   *
   * cms-service creates the next version of the content of the publication
   * and answers with the content row of every message of the post. The
   * telegram side follows: the edited message points to the new row, the
   * deleted message is removed from the post.
   */
  @Process(AUTO_IMPORT_SYNC_JOB)
  async sync(job: Job<AutoImportSyncJobPayload>) {
    const { channelId, organizationId, editedMessageIds, deletedMessageIds } =
      job.data;

    const posts = await this.groupByPost(
      channelId,
      organizationId,
      editedMessageIds,
      deletedMessageIds,
    );

    for (const [postId, state] of posts) {
      await this.syncPost(postId, state, channelId, organizationId);
    }

    return { posts: posts.size };
  }

  /**
   * Finds the post of every changed message.
   *
   * The messages of one album belong to one post, the messages of different
   * albums do not — so the changed messages are grouped by their post.
   */
  private async groupByPost(
    channelId: string,
    organizationId: string,
    editedMessageIds: string[],
    deletedMessageIds: string[],
  ): Promise<Map<string, PostSyncState>> {
    const posts = new Map<string, PostSyncState>();

    for (const tgId of [...editedMessageIds, ...deletedMessageIds]) {
      const found = await this.posts.getTelegramPostIdsByTgIds({
        channelId,
        tgIds: [tgId],
        organizationId,
      });
      const postId = found?.[0]?.id;
      if (!postId) {
        this.logger.warn(
          `The message ${tgId} of the channel ${channelId} was not imported — the synchronization is skipped`,
        );
        continue;
      }

      let state = posts.get(postId);
      if (!state) {
        state = { edited: new Set<string>(), deleted: new Set<string>() };
        posts.set(postId, state);
      }
      if (editedMessageIds.includes(tgId)) state.edited.add(tgId);
      if (deletedMessageIds.includes(tgId)) state.deleted.add(tgId);
    }

    return posts;
  }

  /**
   * Synchronizes one post with the state of the channel.
   */
  private async syncPost(
    postId: string,
    state: PostSyncState,
    channelId: string,
    organizationId: string,
  ): Promise<void> {
    const post = await this.posts.getTelegramPostById({
      id: postId,
      organizationId,
    });
    if (!post) {
      this.logger.warn(
        `The post ${postId} does not exist — the synchronization is skipped`,
      );
      return;
    }

    const response = await this.cms.syncTelegramPostMessages({
      postId,
      channelId,
      messages: post.messages.map((message) => ({
        tgId: message.tgId,
        messageContentId: message.messageContentId,
        deleted: state.deleted.has(message.tgId),
        edited: state.edited.has(message.tgId),
      })),
      organizationId,
    });

    if (response.error) {
      throw new Error(
        response.error.message ??
          'The synchronization of the messages of the post failed',
      );
    }

    // The content row of every message after the synchronization.
    const contentIds = new Map(
      (response.success?.messages ?? []).map((message) => [
        message.tgId,
        message.messageContentId,
      ]),
    );

    const remaining = post.messages.filter(
      (message) => !state.deleted.has(message.tgId),
    );
    const removed = post.messages.filter((message) =>
      state.deleted.has(message.tgId),
    );

    // The post keeps the link between the telegram messages and the rows of
    // the content of the publication.
    await this.posts.updateTelegramPostById({
      id: postId,
      organizationId,
      channel: post.channel.id,
      url: post.url,
      groupedId: post.groupedId ?? undefined,
      raw: this.buildPostRaw(post.raw, remaining, contentIds),
    });

    // The edited message points to the new row of the content.
    for (const message of remaining) {
      const messageContentId =
        contentIds.get(message.tgId) ?? message.messageContentId;
      if (messageContentId === message.messageContentId) continue;
      await this.posts.updateTelegramMessageById({
        id: message.id,
        organizationId,
        postId,
        messageContentId,
        tgId: message.tgId,
      });
    }

    // The deleted messages are removed from the post.
    if (removed.length > 0) {
      await this.posts.deleteTelegramMessagesByIds({
        arrayIds: removed.map((message) => message.id),
        organizationId,
      });
    }

    // A post without messages is not a post anymore.
    if (remaining.length === 0) {
      await this.posts.deleteTelegramPostById({ id: postId, organizationId });
    }

    this.logger.log(
      `The post ${postId} of the channel ${channelId} was synchronized: ${state.edited.size} edited, ${state.deleted.size} deleted`,
    );
  }

  /**
   * Rebuilds the raw data of the post.
   *
   * The raw keeps the copy of the link between the telegram messages and the
   * rows of the content of the publication — the fields that are not related
   * to the link are kept as they are.
   */
  private buildPostRaw(
    raw: unknown,
    remaining: { messageContentId: string; tgId: string }[],
    contentIds: Map<string, string>,
  ): Record<string, unknown> {
    const base =
      typeof raw === 'string'
        ? this.parseJson(raw)
        : this.parseJson(JSON.stringify(raw ?? {}));

    return {
      ...base,
      fileIds: remaining.map((message) => ({
        messageContentId:
          contentIds.get(message.tgId) ?? message.messageContentId,
        tgId: message.tgId,
      })),
    };
  }

  /**
   * Reads a json value, an unreadable value is an empty object.
   */
  private parseJson(value: string): Record<string, unknown> {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
}
