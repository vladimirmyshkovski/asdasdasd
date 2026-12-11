import { CmsServiceError } from '@kvads/common-module';
import {
  GetPublicationByIdInputDto,
  GetPublicationByIdOutputDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
  GetPublicationsByPlanChannelIdSuccessResponseDto,
  UpdatePublicationByIdResponseDto,
} from '@kvads/proto/target/cms/publication/dto';
import type {
  GetPublicationsByChannelIdArgs,
  GetPublicationsByChannelIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
} from '../../../edgeql/queries';
import { Injectable } from '@nestjs/common';
import { UpdatePublicationByIdRequestDto } from '../dto/updatePublicationByIdRequest.dto';
import { PublicationDatabaseProvider } from '../provider/db.provider';
import { requireOrganizationId } from '../../common/require-organization-id';
import {
  assertDateRange,
  requirePublicationStatus,
} from '../../common/validation';

/**
 * Pure CRUD operations for Publication domain.
 *
 * Owns: DB-level reads, updates, list queries. No queue, no telegram/gRPC,
 * no scheduler. Cross-cutting operations that mix CRUD with publishing
 * (createPublication, deletePublicationById, restorePublicationById,
 * updatePublicatedPostByPublicationId) stay in PublicationService until
 * Step 4 (PublicationPublisherService extraction).
 *
 * Throws `CmsServiceError` on missing records / unknown failures. The
 * controller boundary (`publication.controller.ts`) catches and converts
 * to proto `oneof error` via `toPublicationErrorResponse`.
 *
 * The `as X` casts on `publication as GetPublicationByIdOutputDto` and
 * `publications as GetPublicationsByPlanChannelIdSuccessResponseDto`
 * replace the previous `as unknown as X` pattern. They are direct
 * runtime-to-proto-DTO assertions; the underlying values originate from
 * EdgeQL providers whose return shape matches the proto DTO contract.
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
      await this.publicationDatabaseProvider.getPublicationById({
        ...request,
        organizationId: requireOrganizationId(request),
      });
    if (!publication) {
      throw new CmsServiceError({
        code: 'PUBLICATION_DOES_NOT_EXIST',
        message: `Publication ${request.id} not found`,
      });
    }
    return publication as GetPublicationByIdOutputDto;
  }

  async getPublicationsByPlanChannelId(
    request: GetPublicationsByPlanChannelIdRequestDto,
  ): Promise<GetPublicationsByPlanChannelIdResponseDto> {
    const publications =
      await this.publicationDatabaseProvider.getPublicationsByPlanChannelId({
        ...request,
        organizationId: requireOrganizationId(request),
        offset: Number(request.offset),
        limit: Number(request.limit),
      });

    if (!publications) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: 'Failed to load publications by plan+channel',
      });
    }
    return {
      success: {
        publications,
      } as GetPublicationsByPlanChannelIdSuccessResponseDto,
    };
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
    const { id, contentId, channelId, planId, postId, startDate, endDate } =
      request;
    const status = requirePublicationStatus(request.status);
    assertDateRange(startDate, endDate);
    const organizationId = requireOrganizationId(request);
    const response =
      await this.publicationDatabaseProvider.updatePublicationById({
        id,
        organizationId,
        contentId,
        planId,
        status,
        postId,
        channelId,
        startDate,
        endDate,
      });
    if (!response) {
      throw new CmsServiceError({
        code: 'PUBLICATION_DOES_NOT_EXIST',
        message: `Publication ${id} not found`,
      });
    }
    return { success: { id: response.id } };
  }
}
