import { Controller } from '@nestjs/common';
import { CmsServiceError } from '@kvads/common-module';
import {
  PublicationServiceController,
  GetPublicationsByPlanIdRequest,
  GetPublicationsByPlanIdResponse,
  GetPublicationsByChannelIdRequest,
  GetPublicationsByChannelIdResponse,
  GetPublicationsByPlanIdSuccessResponse,
  DeletePublicationByIdResponse,
  RestorePublicationByIdResponse,
  PublishPublicationByIdRequest,
  PublishPublicationByIdResponse,
  UnpublishPublicationByIdRequest,
  UnpublishPublicationByIdResponse,
  UpdatePublicationByIdRequest,
  UpdatePublicationByIdResponse,
  FromTgMessagesToPublicationRequest,
  FromTgMessagesToPublicationResponse,
  AutoImportTelegramMessagesRequest,
  AutoImportTelegramMessagesResponse,
  SyncTelegramPostMessagesRequest,
  SyncTelegramPostMessagesResponse,
  UpdatePublicatedPostByPublicationIdRequest,
  UpdatePublicatedPostByPublicationIdResponse,
  ResendPublicationByIdRequest,
  ResendPublicationByIdResponse,
  GetPublicationStatusRequest,
  GetPublicationStatusResponse,
} from '@kvads/proto/target/cms/publication/publication.pb';
import {
  CreatePublicationResponseDto,
  DeletePublicationByIdRequestDto,
  GetPublicationByIdRequestDto,
  GetPublicationByIdResponseDto,
  RestorePublicationByIdRequestDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
} from '@kvads/proto/target/cms/publication/dto';
import { PublicationService } from './publication.service';
import { PublicationImporter } from './importer/publication.importer';
import { PublicationPublisherService } from './publisher/publication.publisher.service';
import { PublicationResenderService } from './resender';
import { PublicationSyncService } from './sync/publication.sync.service';
import { PublicationServiceControllerMethods } from '@kvads/proto/target/cms/publication/publication.pb';
import { toPublicationErrorResponse } from './publication.handler';
import { CreatePublicationRequestDto } from './dto/createPublicationInputDto';
import { requireOrganizationId } from '../common/require-organization-id';

/**
 * PublicationController — gRPC entry point for the publication domain.
 *
 * Each handler wraps its service call in try/catch and converts any thrown
 * `CmsServiceError` (or other error) to the proto `oneof error` response via
 * `toPublicationErrorResponse`. This is the single boundary that turns
 * runtime errors into proto-typed error responses — service methods throw,
 * the controller catches and shapes.
 *
 * The `as X` cast on `getPublicationsByPlanId` (line 128 of the original
 * file) replaces the previous `as unknown as GetPublicationsByPlanIdSuccessResponse`.
 * It is a direct runtime-to-proto-DTO assertion.
 */
@Controller()
@PublicationServiceControllerMethods()
export class PublicationController implements PublicationServiceController {
  constructor(
    private readonly publicationService: PublicationService,
    private readonly publicationImporter: PublicationImporter,
    private readonly publicationPublisherService: PublicationPublisherService,
    private readonly publicationResenderService: PublicationResenderService,
    private readonly publicationSyncService: PublicationSyncService,
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationResponseDto> {
    try {
      const success = await this.publicationService.createPublication(request);
      return { success };
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async getPublicationById(
    request: GetPublicationByIdRequestDto,
  ): Promise<GetPublicationByIdResponseDto> {
    try {
      const success = await this.publicationService.getPublicationById(request);
      return {
        success: {
          ...success,
          channelId: success.channelId ? success.channelId : '',
          content: { id: success?.content?.id || '' },
          postId: success?.postId || '',
        },
      };
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async getPublicationsByPlanChannelId(
    request: GetPublicationsByPlanChannelIdRequestDto,
  ): Promise<GetPublicationsByPlanChannelIdResponseDto> {
    try {
      return await this.publicationService.getPublicationsByPlanChannelId(
        request,
      );
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdRequest,
  ): Promise<GetPublicationsByChannelIdResponse> {
    try {
      const response = await this.publicationService.getPublicationsByChannelId(
        {
          ...request,
          organizationId: requireOrganizationId(request),
        },
      );

      const publications = response.map((publication) => ({
        ...publication,
        postId: publication.postId ?? undefined,
        channelId: publication.channelId ?? undefined,
        content: publication.content ?? undefined,
      }));

      return { success: { publications } };
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdRequest,
  ): Promise<GetPublicationsByPlanIdResponse> {
    try {
      const response = await this.publicationService.getPublicationsByPlanId({
        id: request.planId,
        ...request,
        organizationId: requireOrganizationId(request),
      });
      if (!response?.publications) {
        throw new CmsServiceError({
          code: 'UNRECOGNIZED',
          message: 'No publications found for plan',
        });
      }
      return {
        success: {
          publications: response.publications,
        } as GetPublicationsByPlanIdSuccessResponse,
      };
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequest,
  ): Promise<UpdatePublicationByIdResponse> {
    try {
      // TODO: Need to fix request data
      return await this.publicationService.updatePublicationById({
        ...request,
        channelId: String(request.channelId),
        contentId: String(request.contentId),
        status: String(request.status),
        startDate: String(request.startDate),
        endDate: String(request.endDate),
      });
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequestDto,
  ): Promise<DeletePublicationByIdResponse> {
    try {
      return await this.publicationService.deletePublicationById({
        ...request,
        isDeleted: true,
      });
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async restorePublicationById(
    request: RestorePublicationByIdRequestDto,
  ): Promise<RestorePublicationByIdResponse> {
    try {
      return await this.publicationService.restorePublicationById({
        ...request,
        isDeleted: false,
      });
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async publishPublicationById(
    request: PublishPublicationByIdRequest,
  ): Promise<PublishPublicationByIdResponse> {
    try {
      return await this.publicationPublisherService.publishPublicationById(
        request,
      );
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async unpublishPublicationById(
    request: UnpublishPublicationByIdRequest,
  ): Promise<UnpublishPublicationByIdResponse> {
    try {
      return await this.publicationPublisherService.unpublishPublicationById(
        request,
      );
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async fromTgMessagesToPublication(
    request: FromTgMessagesToPublicationRequest,
  ): Promise<FromTgMessagesToPublicationResponse> {
    try {
      return await this.publicationImporter.fromTgMessagesToPublication(
        request,
      );
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  /**
   * Creates a publication for messages that appeared in a telegram channel.
   * Called by telegram-service for channels with auto-import enabled.
   */
  async autoImportTelegramMessages(
    request: AutoImportTelegramMessagesRequest,
  ): Promise<AutoImportTelegramMessagesResponse> {
    try {
      return await this.publicationImporter.autoImportTelegramMessages(request);
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  /**
   * Synchronizes the content of an auto-imported publication with the state
   * of the telegram channel: a message was edited or deleted.
   *
   * Nothing is deleted — the change creates the next version of the content.
   * Called by telegram-service for channels with auto-import enabled.
   */
  async syncTelegramPostMessages(
    request: SyncTelegramPostMessagesRequest,
  ): Promise<SyncTelegramPostMessagesResponse> {
    try {
      return await this.publicationSyncService.syncTelegramPostMessages(
        request,
      );
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async updatePublicatedPostByPublicationId(
    request: UpdatePublicatedPostByPublicationIdRequest,
  ): Promise<UpdatePublicatedPostByPublicationIdResponse> {
    try {
      return await this.publicationService.updatePublicatedPostByPublicationId(
        request,
      );
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async resendPublicationById(
    request: ResendPublicationByIdRequest,
  ): Promise<ResendPublicationByIdResponse> {
    try {
      await this.publicationResenderService.resendPublicationById(
        request.id,
        request.organizationId ?? '',
      );
      return { success: { id: request.id } };
    } catch (err) {
      return toPublicationErrorResponse(err);
    }
  }

  async getPublicationStatus(
    request: GetPublicationStatusRequest,
  ): Promise<GetPublicationStatusResponse> {
    const status = await this.publicationResenderService.getPublicationStatus(
      request.id,
      request.organizationId ?? '',
    );
    return {
      success: {
        id: status.id,
        lastAttemptAt: status.lastAttemptAt,
        lastError: status.lastError,
        attemptCount: status.attemptCount,
        inDLQ: status.inDLQ,
      },
    };
  }
}
