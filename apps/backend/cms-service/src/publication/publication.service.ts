import {
  CreatePublicationOutputDto,
  DeletePublicationByIdRequestDto,
  GetPublicationByIdInputDto,
  GetPublicationByIdOutputDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
  RestorePublicationByIdRequestDto,
  UpdatePublicationByIdResponseDto,
} from '@kvads/proto/target/cms/publication/dto';
import type {
  DeletePublicationByIdResponse,
  FromTgMessagesToPublicationRequest,
  FromTgMessagesToPublicationResponse,
  RestorePublicationByIdResponse,
} from '@kvads/proto/target/cms/publication/publication.pb';
import { PublicationServiceErrorCode } from '@kvads/proto/target/cms/publication/publication.pb';
import type { FileRequest } from '@kvads/proto/target/telegram/channel.pb';
import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';
import { GelError } from 'gel';
import type {
  GetPublicationsByChannelIdArgs,
  GetPublicationsByChannelIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
} from '@edgeql/queries';
import { ContentService } from '../content';
import { UpdatePublicationByIdRequestDto } from './dto/updatePublicationByIdRequest.dto';
import { PublicationDatabaseProvider } from './provider';
import { TelegramChannelGrpcServiseProvider } from './provider/grcp.channel.provider';
import { handlePublicationServiceError } from './publication.handler';
import { logger } from './publication.logger';
import { PlanService } from '../plan';
import {
  UpdatePublicatedPostByPublicationIdRequestDto,
  UpdatePublicatedPostByPublicationIdResponseDto,
} from './dto/updatePublicatedPostByPublicationId.dto';
import { CreatePublicationRequestDto } from './dto/createPublicationInputDto';
import { PublicationImporter } from './importer/publication.importer';
import { PublicationCrudService } from './crud/publication.crud.service';
import { PublicationPublisherService } from './publisher/publication.publisher.service';

/**
 * PublicationService — orchestrator for the publication domain.
 *
 * After W2 Step 4: CRUD→PublicationCrudService, publisher→PublicationPublisherService,
 * importer→PublicationImporter. This class owns the remaining mixed-methods
 * (createPublication, deletePublicationById, restorePublicationById,
 * updatePublicatedPostByPublicationId) and thin delegators that preserve the
 * public API surface for cross-service callers.
 */
@Injectable()
export class PublicationService {
  private logger = logger;
  constructor(
    @InjectQueue('cms:publication') private publicationQueue: Queue,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly telegramChannelGrcpServiseProvider: TelegramChannelGrpcServiseProvider,
    private readonly contentService: ContentService,
    private readonly planService: PlanService,
    private readonly publicationImporter: PublicationImporter,
    private readonly publicationCrudService: PublicationCrudService,
    private readonly publicationPublisherService: PublicationPublisherService,
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationOutputDto> {
    const { startDate, endDate } = request;
    const { id } =
      await this.publicationDatabaseProvider.createPublication(request);

    if (startDate) {
      const callback = async () => {
        await this.publicationPublisherService.publishPublicationById({ id });
      };
      const date = new Date(startDate);
      this.publicationPublisherService.addPublicationTask({
        id,
        callback,
        date,
      });

      const now = new Date();
      const delay = date.getTime() - now.getTime();
      await this.publicationQueue.add('publish', { id }, { delay });
    }

    if (endDate) {
    }

    // E2E: не вызываем publishPublicationById — требует telegram-service
    // if (!startDate && !endDate) {
    //   await this.publishPublicationById({ id });
    // }
    return { id };
  }

  async getPublicationById(
    request: GetPublicationByIdInputDto,
  ): Promise<GetPublicationByIdOutputDto> {
    return this.publicationCrudService.getPublicationById(request);
  }

  async getPublicationsByPlanChannelId(
    request: GetPublicationsByPlanChannelIdRequestDto,
  ): Promise<GetPublicationsByPlanChannelIdResponseDto> {
    return this.publicationCrudService.getPublicationsByPlanChannelId(request);
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdArgs,
  ): Promise<GetPublicationsByPlanIdReturns> {
    return this.publicationCrudService.getPublicationsByPlanId(request);
  }

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdArgs,
  ): Promise<GetPublicationsByChannelIdReturns> {
    return this.publicationCrudService.getPublicationsByChannelId(request);
  }

  async updatePublicatedPostByPublicationId(
    request: UpdatePublicatedPostByPublicationIdRequestDto,
  ): Promise<UpdatePublicatedPostByPublicationIdResponseDto> {
    try {
      const { publicationId, newContentId } = request;
      const publication = await this.getPublicationById({ id: publicationId });
      if (!publication.content) {
        //throw new Error('PUBLICATION_NOT_HAS_CONTENT');
        return handlePublicationServiceError({
          code: PublicationServiceErrorCode.PUBLICATION_NOT_HAS_CONTENT,
        });
      }
      if (!publication.postId) {
        //throw new Error('PUBLICATION_NOT_POSTED');
        return handlePublicationServiceError({
          code: PublicationServiceErrorCode.PUBLICATION_NOT_POSTED,
        });
      }
      if (publication.content.id == newContentId) {
        //throw new Error('PASSED_OLD_CONTENT');
        return handlePublicationServiceError({
          code: PublicationServiceErrorCode.PASSED_OLD_CONTENT,
        });
      }

      const oldContentResp = await this.contentService.getContentById({
        id: publication.content.id,
      });
      const newContentResp = await this.contentService.getContentById({
        id: newContentId,
      });

      const oldContent =
        await this.contentService.handleGetContentErrors(oldContentResp);
      const newContent =
        await this.contentService.handleGetContentErrors(newContentResp);

      const updatedPost =
        await this.telegramChannelGrcpServiseProvider.updatePost({
          postId: publication.postId,
          oldContent: { files: JSON.parse(oldContent.raw) as FileRequest[] },
          newContent: { files: JSON.parse(newContent.raw) as FileRequest[] },
        });
      if (!updatedPost.success) {
        if (updatedPost.error)
          return handlePublicationServiceError({
            message: updatedPost.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          });
        else
          return handlePublicationServiceError({
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          });
      }
      return { success: { postId: updatedPost.success.postId } };
    } catch (err) {
      return handlePublicationServiceError({
        message: err.message,
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdResponseDto> {
    return this.publicationCrudService.updatePublicationById(request);
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequestDto,
  ): Promise<DeletePublicationByIdResponse> {
    try {
      const { id } = request;
      const result =
        await this.publicationDatabaseProvider.isPublicationDeletedById({
          id,
        });
      if (!result || result.isDeleted) throw new Error('DOES_NOT_EXIST');

      await this.publicationPublisherService.unpublishPublicationById(request);

      const success =
        await this.publicationDatabaseProvider.switchIsDeletedPublicationById(
          request,
        );
      if (success) return { success };
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.CONTENT_DOES_NOT_EXIST,
      });
    } catch (err) {
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async restorePublicationById(
    request: RestorePublicationByIdRequestDto,
  ): Promise<RestorePublicationByIdResponse> {
    try {
      const result =
        await this.publicationDatabaseProvider.isPublicationDeletedById({
          id: request.id,
        });
      if (result && !result.isDeleted) throw new Error('IS_NOT_DELETED');

      const success =
        await this.publicationDatabaseProvider.switchIsDeletedPublicationById(
          request,
        );
      if (success) {
        await this.publicationPublisherService.publishPublicationById({
          id: request.id,
        });
        return { success };
      }
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
      });
    } catch (err) {
      if (err instanceof GelError) {
        console.error('EdgedDB Error in RestorePublicationById:', err.name);
      }
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async fromTgMessagesToPublication(
    request: FromTgMessagesToPublicationRequest,
  ): Promise<FromTgMessagesToPublicationResponse> {
    return this.publicationImporter.fromTgMessagesToPublication(request);
  }
}
