import { Injectable } from '@nestjs/common';
import { PublicationServiceErrorCode } from '@kvads/proto/target/cms/publication/publication.pb';
import type {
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

@Injectable()
export class PublicationImporter {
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
    const { channelId, messageIds, groupedId, planName } = request;
    const organizationId = requireOrganizationId(request);
    const messageContents =
      await this.telegramChannelGrcpServiseProvider.getContentFromTgMessagesById(
        { channelId, messageIds },
      );
    if (!messageContents.success) {
      if (messageContents.error)
        return {
          error: {
            message: messageContents.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
      else
        return {
          error: {
            message: 'UNRECOGNIZED',
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
    }

    const createContentResp = await this.contentService.createContent({
      raw: JSON.stringify({ files: messageContents.success.messageContents }),
      organizationId,
    });
    if (!createContentResp.success) {
      if (createContentResp.error)
        return {
          error: {
            message: createContentResp.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
      else
        return {
          error: {
            message: 'UNRECOGNIZED',
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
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
      if (channelResp.error)
        return {
          error: {
            message: channelResp.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
      else
        return {
          error: {
            message: 'UNRECOGNIZED',
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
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
      if (postResp.error)
        return {
          error: {
            message: postResp.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
      else
        return {
          error: {
            message: 'UNRECOGNIZED',
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
    }

    const start = Date.now();
    const startAtStr = toEdgedbDate(new Date());
    const end = start + 86400000;
    const endAtStr = toEdgedbDate(new Date(end));

    const planResp = await this.planService.createPlan({
      channelId,
      name: planName,
      organizationId,
      startDate: startAtStr,
      endDate: endAtStr,
    });

    if (!planResp.success) {
      if (planResp.error)
        return {
          error: {
            message: planResp.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
      else
        return {
          error: {
            message: 'UNRECOGNIZED',
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
    }

    // Direct DB call — when called from fromTgMessagesToPublication,
    // createPublication receives startDate=undefined, which means it
    // just delegates to PublicationDatabaseProvider.createPublication
    // and returns { id }
    const { id } = await this.publicationDatabaseProvider.createPublication({
      planId: planResp.success.id,
      channelId,
      organizationId,
      postId: postResp.success.id,
      contentId: content.id,
      startDate: undefined,
      endDate: endAtStr,
      status: 'Published',
    });

    console.log(id);
    return { success: { publicationId: id } };
  }
}
