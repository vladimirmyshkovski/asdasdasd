import { Injectable, Logger } from '@nestjs/common';
import { CmsServiceError } from '@kvads/common-module';
import type {
  SyncTelegramPostMessage,
  SyncTelegramPostMessagesRequest,
  SyncTelegramPostMessagesResponse,
} from '@kvads/proto/target/cms/publication/publication.pb';
import { ContentService } from '../../content/content.service';
import { requireOrganizationId } from '../../common/require-organization-id';
import { PublicationService } from '../publication.service';
import { PublicationDatabaseProvider } from '../provider/db.provider';
import { TelegramChannelGrpcServiseProvider } from '../provider/grcp.channel.provider';

/**
 * A row of a content version — one message of the album.
 *
 * The rows are shared between the versions of a content, so the id of a row
 * identifies the message it holds across the whole chain.
 */
interface ContentVersionRow {
  id: string;
  text: string;
  url: string;
}

/**
 * A file of the next version of a content.
 *
 * `prevId` is the row the file replaces — the row of the message in the
 * version that is updated. The row is reused when the message did not change
 * and becomes the base of the next generation when it did.
 */
interface ContentVersionFile {
  text?: string;
  url?: string;
  prevId: string;
  tgId: string;
}

/**
 * Synchronizes the content of an auto-imported publication with the state of
 * the telegram channel.
 *
 * A message of the channel was edited or deleted — the content of the
 * publication has to follow. **Nothing is deleted in cms-service**: the change
 * creates the next version of the content.
 *
 * - the edited message gets the next generation of its `MessageContent` row
 *   (`prev` points at the row it replaces);
 * - the unchanged messages keep the row they share with the current version;
 * - a deleted message is not linked into the new version — its row stays in
 *   the database and in the previous versions.
 *
 * The publication is switched to the new version, so the whole chain of the
 * versions stays walkable and every version can still be diffed.
 */
@Injectable()
export class PublicationSyncService {
  private readonly logger = new Logger(PublicationSyncService.name);

  constructor(
    private readonly contentService: ContentService,
    private readonly publicationService: PublicationService,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly telegramChannelGrpcService: TelegramChannelGrpcServiseProvider,
  ) {}

  /**
   * Creates the next version of the content of the publication that belongs
   * to the given telegram post.
   *
   * The caller (telegram-service) sends the state of every message of the
   * post: the row that currently holds its content and whether the message was
   * edited or deleted in the channel.
   */
  async syncTelegramPostMessages(
    request: SyncTelegramPostMessagesRequest,
  ): Promise<SyncTelegramPostMessagesResponse> {
    const organizationId = requireOrganizationId(request);
    const { postId, channelId } = request;

    const publication =
      await this.publicationDatabaseProvider.getPublicationByPostId({
        postId,
        organizationId,
      });
    if (!publication) {
      // The messages of the post were never imported — there is nothing to
      // synchronize. A missing publication is not an error: the import may
      // have failed and the deletion of the messages is the only change.
      this.logger.warn(
        `The post ${postId} has no publication — the synchronization is skipped`,
      );
      return {
        success: {
          publicationId: '',
          contentId: '',
          changed: false,
          messages: [],
        },
      };
    }

    const current = await this.publicationService.getPublicationById({
      id: publication.id,
      organizationId,
    });
    const currentContentId = current.content?.id;
    if (!currentContentId) {
      throw new CmsServiceError({
        code: 'PUBLICATION_NOT_HAS_CONTENT',
        message: `Publication ${publication.id} has no content`,
      });
    }
    if (!current.channelId) {
      throw new CmsServiceError({
        code: 'PUBLICATION_DOES_NOT_EXIST',
        message: `Publication ${publication.id} has no channel`,
      });
    }

    const rows = await this.loadVersionRows(currentContentId, organizationId);
    const fresh = await this.fetchFreshContent(request, channelId);
    const files = this.buildFiles(rows, request.messages, fresh);

    // Nothing changed — the content stays on the current version.
    if (!this.hasChanged(rows, files)) {
      this.logger.log(
        `The content of the publication ${publication.id} did not change`,
      );
      return {
        success: {
          publicationId: publication.id,
          contentId: currentContentId,
          changed: false,
          messages: files.map((file) => ({
            tgId: file.tgId,
            messageContentId: file.prevId,
          })),
        },
      };
    }

    // The next version of the content: the unchanged messages share their
    // row with the current version, the changed ones get a new generation and
    // the deleted ones are not linked at all.
    const updated = await this.contentService.updateContentById({
      id: currentContentId,
      raw: JSON.stringify({
        files: files.map(({ text, url, prevId }) => ({ text, url, prevId })),
      }),
      organizationId,
    });
    const nextContentId = updated.success?.id;
    if (!nextContentId) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `The content ${currentContentId} was not updated`,
      });
    }

    // The publication points to the new version from now on.
    await this.publicationService.updatePublicationById({
      id: publication.id,
      organizationId,
      contentId: nextContentId,
      planId: current.plan.id,
      channelId: current.channelId,
      postId: current.postId ?? undefined,
      status: current.status,
      startDate: current.startDate,
      endDate: current.endDate,
    });

    // The content row of every message after the synchronization — the
    // telegram side stores it in `TelegramMessage.messageContentId`.
    const nextRows = await this.loadVersionRows(nextContentId, organizationId);

    this.logger.log(
      `The publication ${publication.id} was synchronized: content ${currentContentId} → ${nextContentId}`,
    );

    return {
      success: {
        publicationId: publication.id,
        contentId: nextContentId,
        changed: true,
        messages: files.map((file, index) => ({
          tgId: file.tgId,
          messageContentId: nextRows[index]?.id ?? file.prevId,
        })),
      },
    };
  }

  /**
   * Loads the messages of a content version in the order of the album.
   */
  private async loadVersionRows(
    contentId: string,
    organizationId: string,
  ): Promise<ContentVersionRow[]> {
    const response = await this.contentService.getContentById({
      id: contentId,
      organizationId,
    });
    const raw = response.success?.raw;
    if (!raw) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `Content ${contentId} not found`,
      });
    }
    return JSON.parse(raw) as ContentVersionRow[];
  }

  /**
   * Reads the current content of the edited messages from telegram-service.
   *
   * The messages are read one by one: a group of messages is only read as a
   * group, and the edited messages of a post do not have to form one.
   */
  private async fetchFreshContent(
    request: SyncTelegramPostMessagesRequest,
    channelId: string,
  ): Promise<Map<string, { text?: string; url?: string }>> {
    const fresh = new Map<string, { text?: string; url?: string }>();
    const edited = request.messages
      .filter((message) => message.edited && !message.deleted)
      .map((message) => message.tgId);

    for (const tgId of edited) {
      const response =
        await this.telegramChannelGrpcService.getContentFromTgMessagesById({
          channelId,
          messageIds: [tgId],
        });
      if (!response.success) {
        throw new CmsServiceError({
          code: 'UNRECOGNIZED',
          message:
            response.error?.message ??
            `The content of the message ${tgId} cannot be read`,
        });
      }
      for (const content of response.success.messageContents ?? []) {
        fresh.set(content.tgId, { text: content.text, url: content.url });
      }
    }

    return fresh;
  }

  /**
   * Composes the files of the next version.
   *
   * The order of the album is the order of the current version, the deleted
   * messages are dropped and the edited ones get the content that was read
   * from telegram.
   */
  private buildFiles(
    rows: ContentVersionRow[],
    messages: SyncTelegramPostMessage[],
    fresh: Map<string, { text?: string; url?: string }>,
  ): ContentVersionFile[] {
    const byContentId = new Map(
      messages.map((message) => [message.messageContentId, message]),
    );

    const files: ContentVersionFile[] = [];
    for (const row of rows) {
      const message = byContentId.get(row.id);
      // The message is not part of the post anymore.
      if (!message) continue;
      // The message was removed from the channel — it is not linked into the
      // new version, its row stays in the database.
      if (message.deleted) continue;

      const content = fresh.get(message.tgId);
      files.push({
        text: content ? content.text : row.text,
        url: content ? content.url : row.url,
        prevId: row.id,
        tgId: message.tgId,
      });
    }

    return files;
  }

  /**
   * Tells whether the composed files differ from the current version.
   */
  private hasChanged(
    rows: ContentVersionRow[],
    files: ContentVersionFile[],
  ): boolean {
    // A message was dropped — the album became shorter.
    if (files.length !== rows.length) return true;

    return files.some((file, index) => {
      const row = rows[index];
      return (
        (file.text ?? '') !== (row.text ?? '') ||
        (file.url ?? '') !== (row.url ?? '')
      );
    });
  }
}
