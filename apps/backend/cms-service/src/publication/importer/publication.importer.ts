import { Injectable, Logger } from '@nestjs/common';
import { CmsServiceError } from '@kvads/common-module';
import type {
  AutoImportTelegramMessagesRequest,
  AutoImportTelegramMessagesResponse,
  FromTgMessagesToPublicationRequest,
  FromTgMessagesToPublicationResponse,
} from '@kvads/proto/target/cms/publication/publication.pb';
import { ContentService } from '../../content/content.service';
import { PlanService } from '../../plan/plan.service';
import { TelegramChannelGrpcServiseProvider } from '../provider/grcp.channel.provider';
import { TelegramPostGrpcServiseProvider } from '../provider/grpc.app.provider';
import { PublicationDatabaseProvider } from '../provider/db.provider';
import { toEdgedbDate, buildPlatformChannelUrl } from '../../common/helpers';
import { requireOrganizationId } from '../../common/require-organization-id';

/**
 * Turns telegram messages into a publication.
 *
 * The import is a chain of calls: the content of the messages is fetched from
 * telegram-service (text + media), stored as a `Content` version, the
 * `TelegramPost` of the channel is created with the ids of the created
 * `MessageContent` rows, a plan is created and finally the publication binds
 * content + post + plan together.
 *
 * `autoImportTelegramMessages` is the entry point of the telegram auto-import:
 * it is called by telegram-service as soon as a new message (or album) of a
 * channel with auto-import enabled appears. It checks that the messages were
 * not imported before and marks the created publication with `autoImported`.
 */
@Injectable()
export class PublicationImporter {
  private readonly logger = new Logger(PublicationImporter.name);

  constructor(
    private readonly telegramChannelGrcpServiseProvider: TelegramChannelGrpcServiseProvider,
    private readonly telegramPostGrcpServiseProvider: TelegramPostGrpcServiseProvider,
    private readonly contentService: ContentService,
    private readonly planService: PlanService,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
  ) {}

  async fromTgMessagesToPublication(
    request: FromTgMessagesToPublicationRequest,
  ): Promise<FromTgMessagesToPublicationResponse> {
    const organizationId = requireOrganizationId(request);
    const { publicationId } = await this.importMessages(
      {
        channelId: request.channelId,
        messageIds: request.messageIds,
        groupedId: request.groupedId,
        planName: request.planName,
        organizationId,
      },
      false,
    );
    return { success: { publicationId } };
  }

  /**
   * Creates a publication for messages that appeared in a telegram channel.
   *
   * Idempotent: if the messages were imported before, the existing
   * publication is returned with `alreadyImported = true` and nothing is
   * created.
   */
  async autoImportTelegramMessages(
    request: AutoImportTelegramMessagesRequest,
  ): Promise<AutoImportTelegramMessagesResponse> {
    const organizationId = requireOrganizationId(request);
    const { channelId, messageIds, groupedId, planName } = request;

    if (!messageIds || messageIds.length === 0) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: 'NEED_MESSAGE_ID',
      });
    }

    const existing = await this.findExistingImport({
      channelId,
      messageIds,
      organizationId,
    });
    if (existing) {
      this.logger.log(
        `Auto import of channel ${channelId} is skipped: messages ${messageIds.join(',')} were imported before`,
      );
      return {
        success: {
          publicationId: existing.publicationId,
          postId: existing.postId,
          alreadyImported: true,
        },
      };
    }

    const { publicationId, postId } = await this.importMessages(
      {
        channelId,
        messageIds,
        groupedId,
        planName,
        organizationId,
      },
      true,
    );

    return {
      success: {
        publicationId,
        postId,
        alreadyImported: false,
      },
    };
  }

  /**
   * Looks for a publication that was created for the given telegram messages.
   *
   * The telegram side knows which posts contain the given message ids, the
   * cms side knows which publication belongs to a post. Both are needed to
   * tell an already imported group of messages from a new one.
   */
  private async findExistingImport({
    channelId,
    messageIds,
    organizationId,
  }: {
    channelId: string;
    messageIds: string[];
    organizationId: string;
  }): Promise<{ publicationId: string; postId: string } | null> {
    const postsResp =
      await this.telegramPostGrcpServiseProvider.getTelegramPostIdsByTgIds({
        channelId,
        tgIds: messageIds,
        organizationId,
      });
    if (!postsResp.success) {
      this.logger.warn(
        `Cannot check the imported messages of channel ${channelId}: ${
          postsResp.error?.message ?? 'UNRECOGNIZED'
        }`,
      );
      return null;
    }

    const postIds = postsResp.success.postIds ?? [];
    for (const postId of postIds) {
      const publication =
        await this.publicationDatabaseProvider.getPublicationByPostId({
          postId,
          organizationId,
        });
      if (publication) {
        return { publicationId: publication.id, postId };
      }
    }

    return null;
  }

  /**
   * The import chain itself. Throws `CmsServiceError` on any failure — the
   * controller converts it into the proto `oneof error` response.
   */
  private async importMessages(
    request: {
      channelId: string;
      messageIds: string[];
      groupedId?: string;
      planName?: string;
      organizationId: string;
    },
    autoImported: boolean,
  ): Promise<{ publicationId: string; postId: string }> {
    const { channelId, messageIds, groupedId, planName, organizationId } =
      request;

    const messageContents =
      await this.telegramChannelGrcpServiseProvider.getContentFromTgMessagesById(
        { channelId, messageIds },
      );
    if (!messageContents.success) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: messageContents.error?.message ?? 'UNRECOGNISED',
      });
    }

    const createContentResp = await this.contentService.createContent({
      raw: JSON.stringify({ files: messageContents.success.messageContents }),
      organizationId,
    });
    if (!createContentResp.success) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: createContentResp.error?.message ?? 'UNRECOGNISED',
      });
    }
    const getContentResp = await this.contentService.getContentById({
      id: createContentResp.success.id,
      organizationId,
    });
    const content =
      await this.contentService.handleGetContentErrors(getContentResp);
    const firstId = Math.min(...messageIds.map((id) => Number(id)));
    const channelResp =
      await this.telegramChannelGrcpServiseProvider.getTelegramChannelById({
        id: channelId,
        organizationId,
      });
    if (!channelResp.success) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: channelResp.error?.message ?? 'UNRECOGNISED',
      });
    }

    const raw: { fileIds: { messageContentId: string; tgId: string }[] } = {
      fileIds: [],
    };
    const contentRaw = JSON.parse(content.raw);
    for (let i = 0; i < contentRaw.length; i++) {
      const element = contentRaw[i];
      raw.fileIds.push({
        messageContentId: element.id,
        tgId: messageContents.success.messageContents[i].tgId,
      });
    }

    const postResp = await this.telegramPostGrcpServiseProvider.createPost({
      url: buildPlatformChannelUrl(
        { platform: 'Telegram', username: channelResp.success.username },
        firstId,
      ),
      groupedId,
      channel: channelId,
      raw: JSON.stringify(raw),
      organizationId,
    });

    if (!postResp.success) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: postResp.error?.message ?? 'UNRECOGNISED',
      });
    }

    const start = Date.now();
    const startAtStr = toEdgedbDate(new Date());
    const end = start + 86400000;
    const endAtStr = toEdgedbDate(new Date(end));

    const planResp = await this.planService.createPlan({
      channelId,
      name: planName ?? '',
      organizationId,
      startDate: startAtStr,
      endDate: endAtStr,
    });

    if (!planResp.success) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: planResp.error?.message ?? 'UNRECOGNISED',
      });
    }

    const { id } = await this.publicationDatabaseProvider.createPublication({
      planId: planResp.success.id,
      channelId,
      organizationId,
      postId: postResp.success.id,
      contentId: content.id,
      startDate: undefined,
      endDate: endAtStr,
      status: 'Published',
      autoImported,
    });

    return { publicationId: id, postId: postResp.success.id };
  }
}
