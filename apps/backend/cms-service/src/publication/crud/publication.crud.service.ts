import { PublicationStatus } from '@kvads/proto/target/cms/cms.interfaces';
import {
  GetPublicationByIdInputDto,
  GetPublicationByIdOutputDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
  GetPublicationsByPlanChannelIdSuccessResponseDto,
  UpdatePublicationByIdResponseDto,
} from '@kvads/proto/target/cms/publication/dto';
import { PublicationServiceErrorCode } from '@kvads/proto/target/cms/publication/publication.pb';
import type {
  GetPublicationsByChannelIdArgs,
  GetPublicationsByChannelIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
} from '@edgeql/queries';
import { Injectable } from '@nestjs/common';
import { UpdatePublicationByIdRequestDto } from '../dto/updatePublicationByIdRequest.dto';
import { PublicationDatabaseProvider } from '../provider/db.provider';
import { handlePublicationServiceError } from '../publication.handler';

/**
 * Pure CRUD operations for Publication domain.
 *
 * Owns: DB-level reads, updates, list queries. No queue, no telegram/gRPC,
 * no scheduler. Cross-cutting operations that mix CRUD with publishing
 * (createPublication, deletePublicationById, restorePublicationById,
 * updatePublicatedPostByPublicationId) stay in PublicationService until
 * Step 4 (PublicationPublisherService extraction).
 *
 * Throws on missing records (getPublicationById). Wraps update errors via
 * handlePublicationServiceError for compatibility with the existing
 * {success, error} contract used by callers.
 */
@Injectable()
export class PublicationCrudService {
  constructor(
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
  ) {}

  async getPublicationById(
    request: GetPublicationByIdInputDto,
  ): Promise<GetPublicationByIdOutputDto> {
    const publication =
      await this.publicationDatabaseProvider.getPublicationById(request);
    if (!publication) throw new Error('getPublicationById::response was null');
    return publication as unknown as GetPublicationByIdOutputDto;
  }

  async getPublicationsByPlanChannelId(
    request: GetPublicationsByPlanChannelIdRequestDto,
  ): Promise<GetPublicationsByPlanChannelIdResponseDto> {
    const publications =
      await this.publicationDatabaseProvider.getPublicationsByPlanChannelId({
        ...request,
        offset: Number(request.offset),
        limit: Number(request.limit),
      });

    const success = {
      publications,
    } as unknown as GetPublicationsByPlanChannelIdSuccessResponseDto;
    if (publications) {
      return {
        success,
      };
    }
    return handlePublicationServiceError({
      code: PublicationServiceErrorCode.UNRECOGNIZED,
    });
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdArgs,
  ): Promise<GetPublicationsByPlanIdReturns> {
    return await this.publicationDatabaseProvider.getPublicationsByPlanId(
      request,
    );
  }

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdArgs,
  ): Promise<GetPublicationsByChannelIdReturns> {
    return await this.publicationDatabaseProvider.getPublicationsByChannelId(
      request,
    );
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdResponseDto> {
    try {
      const { id, contentId, channelId, planId, postId, startDate, endDate } =
        request;
      const status = request.status as unknown as PublicationStatus;
      const response =
        await this.publicationDatabaseProvider.updatePublicationById({
          id,
          contentId,
          planId,
          status,
          postId,
          channelId,
          startDate,
          endDate,
        });
      if (response) return { success: { id: response.id } };
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
      });
    } catch (err) {
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }
}
