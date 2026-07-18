import { Controller } from '@nestjs/common';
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
import { PublicationPublisherService } from './publisher/publication.publisher.service';
import { PublicationResenderService } from './resender';
import {
  PublicationServiceControllerMethods,
  PublicationServiceErrorCode,
} from '@kvads/proto/target/cms/publication/publication.pb';
import { CreatePublicationRequestDto } from './dto/createPublicationInputDto';

@Controller()
@PublicationServiceControllerMethods()
export class PublicationController implements PublicationServiceController {
  constructor(
    private readonly publicationService: PublicationService,
    private readonly publicationPublisherService: PublicationPublisherService,
    private readonly publicationResenderService: PublicationResenderService,
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationResponseDto> {
    const success = await this.publicationService.createPublication(request);
    if (success) {
      return {
        success,
      };
    }
    return {
      error: {
        code: PublicationServiceErrorCode.UNRECOGNIZED,
        message: '',
      },
    };
  }

  async getPublicationById(
    request: GetPublicationByIdRequestDto,
  ): Promise<GetPublicationByIdResponseDto> {
    try {
      const success = await this.publicationService.getPublicationById(request);
      if (success) {
        return {
          success: {
            ...success,
            channelId: success.channelId ? success.channelId : '',
            content: { id: success?.content?.id || '' },
            postId: success?.postId || '',
          },
        };
      } else {
        return {
          error: {
            code: PublicationServiceErrorCode.UNRECOGNIZED,
            message: '',
          },
        };
      }
    } catch (err) {
      return {
        error: {
          code: PublicationServiceErrorCode.UNRECOGNIZED,
          message: err,
        },
      };
    }
  }

  async getPublicationsByPlanChannelId(
    request: GetPublicationsByPlanChannelIdRequestDto,
  ): Promise<GetPublicationsByPlanChannelIdResponseDto> {
    return await this.publicationService.getPublicationsByPlanChannelId(
      request,
    );
  }

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdRequest,
  ): Promise<GetPublicationsByChannelIdResponse> {
    const response =
      await this.publicationService.getPublicationsByChannelId(request);
    const publications = response.map((publication: any) => ({
      ...publication,
      channelId: publication.postId ? publication.postId : undefined,
      postId: publication.postId ? publication.postId : undefined,
      content: publication.content ? publication.content : undefined,
    }));

    return { success: { publications } };
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdRequest,
  ): Promise<GetPublicationsByPlanIdResponse> {
    const response = await this.publicationService.getPublicationsByPlanId({
      id: request.planId,
      ...request,
    });
    const success = {
      publications: response?.publications,
    } as unknown as GetPublicationsByPlanIdSuccessResponse;
    if (response?.publications) {
      return {
        success,
      };
    } else {
      return {
        error: {
          code: PublicationServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequest,
  ): Promise<UpdatePublicationByIdResponse> {
    // TODO: Need to fix request data
    const success = await this.publicationService.updatePublicationById({
      ...request,
      channelId: String(request.channelId),
      contentId: String(request.contentId),
      status: String(request.status),
      startDate: String(request.startDate),
      endDate: String(request.endDate),
    });
    if (success) {
      return success;
    } else {
      return {
        error: {
          code: PublicationServiceErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequestDto,
  ): Promise<DeletePublicationByIdResponse> {
    return await this.publicationService.deletePublicationById({
      id: request.id,
      isDeleted: true,
    });
  }

  async restorePublicationById(
    request: RestorePublicationByIdRequestDto,
  ): Promise<RestorePublicationByIdResponse> {
    return await this.publicationService.restorePublicationById({
      id: request.id,
      isDeleted: false,
    });
  }

  async publishPublicationById(
    request: PublishPublicationByIdRequest,
  ): Promise<PublishPublicationByIdResponse> {
    const { success, error } =
      await this.publicationPublisherService.publishPublicationById(request);
    return { success, error };
  }

  async unpublishPublicationById(
    request: UnpublishPublicationByIdRequest,
  ): Promise<UnpublishPublicationByIdResponse> {
    return await this.publicationPublisherService.unpublishPublicationById(
      request,
    );
  }

  async fromTgMessagesToPublication(
    request: FromTgMessagesToPublicationRequest,
  ): Promise<FromTgMessagesToPublicationResponse> {
    return await this.publicationService.fromTgMessagesToPublication(request);
  }

  async updatePublicatedPostByPublicationId(
    request: UpdatePublicatedPostByPublicationIdRequest,
  ): Promise<UpdatePublicatedPostByPublicationIdResponse> {
    return await this.publicationService.updatePublicatedPostByPublicationId(
      request,
    );
  }

  async resendPublicationById(
    request: ResendPublicationByIdRequest,
  ): Promise<ResendPublicationByIdResponse> {
    try {
      await this.publicationResenderService.resendPublicationById(request.id);
      return { success: { id: request.id } };
    } catch (err) {
      return {
        error: {
          code: PublicationServiceErrorCode.UNRECOGNIZED,
          message: (err as Error).message,
        },
      };
    }
  }

  async getPublicationStatus(
    request: GetPublicationStatusRequest,
  ): Promise<GetPublicationStatusResponse> {
    const status = await this.publicationResenderService.getPublicationStatus(
      request.id,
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
