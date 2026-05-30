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
} from '@kvads/proto/src/target/cms/publication/publication.pb';
import {
  CreatePublicationResponseDto,
  DeletePublicationByIdRequestDto,
  GetPublicationByIdRequestDto,
  GetPublicationByIdResponseDto,
  RestorePublicationByIdRequestDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
} from '@kvads/proto/src/target/cms/publication/dto';
import { PublicationService } from './publication.service';
import {
  PublicationServiceControllerMethods,
  PublicationServiceErrorCode,
} from '@kvads/proto/src/target/cms/publication/publication.pb';
import { PublicationDirector } from './builder';
import { Observable } from 'rxjs';
import { CreatePublicationRequestDto } from './dto/createPublicationInputDto';

@Controller()
@PublicationServiceControllerMethods()
export class PublicationController implements PublicationServiceController {
  constructor(private readonly publicationService: PublicationService) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationResponseDto> {
    const publicationDirector: PublicationDirector = new PublicationDirector();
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
    const response = await this.publicationService.getPublicationsByChannelId(
      request,
    );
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
    } as GetPublicationsByPlanIdSuccessResponse;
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
      await this.publicationService.publishPublicationById(request);
    return { success, error };
  }

  async unpublishPublicationById(
    request: UnpublishPublicationByIdRequest,
  ): Promise<UnpublishPublicationByIdResponse> {
    return await this.publicationService.unpublishPublicationById(request);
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
}
