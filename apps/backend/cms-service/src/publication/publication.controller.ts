import { Controller } from '@nestjs/common';
import {
  PublicationServiceController,
  PublicationServiceControllerMethods,
  GetPublicationsByPlanIdRequest,
  GetPublicationsByPlanIdResponse,
  GetPublicationsByPlanIdSuccessResponse,
  GetPublicationsByPlanIdErrorResponse_ErrorCode,
  GetPublicationByIdErrorResponse_ErrorCode,
  CreatePublicationErrorResponse_ErrorCode,
  UpdatePublicationByIdRequest,
  UpdatePublicationByIdResponse,
  UpdatePublicationByIdErrorResponse_ErrorCode,
  DeletePublicationByIdRequest,
  DeletePublicationByIdResponse,
  RestorePublicationByIdRequest,
  RestorePublicationByIdResponse,
  PublishPublicationByIdRequest,
  PublishPublicationByIdResponse,
  GetPublicationsByPlanChannelRequest,
  GetPublicationsByPlanChannelResponse,
} from '@kvads/proto/dist/target/cms/publication.pb';
import { PublicationService } from './publication.service';
import { PublicationDirector, StandartPublicationBuilder } from './builder';
import {
  CreatePublicationRequestDto,
  CreatePublicationResponseDto,
  GetPublicationByIdRequestDto,
  GetPublicationByIdResponseDto,
} from './dto';

@Controller()
@PublicationServiceControllerMethods()
export class PublicationController implements PublicationServiceController {
  constructor(private readonly publicationService: PublicationService) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationResponseDto> {
    const publicationDirector: PublicationDirector = new PublicationDirector();
    /*
    const createPublicationRequestDto: CreatePublicationRequestDto =
      publicationDirector.makeStandartPublication(
        new StandartPublicationBuilder(),
        {
          ...request,
          channelId: request.channelId,
          postId: request.postId,
          startDate: request.startDate,
          endDate: request.endDate,
        },
      );
    */
    const success = await this.publicationService.createPublication({
      // ...createPublicationRequestDto,
      ...request,
    });
    // const success = await this.publicationService.getPublicationById({
    //   id,
    // });
    if (success) {
      return {
        success,
      };
    }
    return {
      error: {
        code: CreatePublicationErrorResponse_ErrorCode.UNRECOGNIZED,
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
            text: '',
            content: { id: success?.content?.id || '' },
            postId: success?.postId || '',
          },
        };
      } else {
        return {
          error: {
            code: GetPublicationByIdErrorResponse_ErrorCode.UNRECOGNIZED,
            message: '',
          },
        };
      }
    } catch (err) {
      return {
        error: {
          code: GetPublicationByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: err,
        },
      };
    }
  }

  async getPublicationsByPlanChannel(
    request: GetPublicationsByPlanChannelRequest,
  ): Promise<GetPublicationsByPlanChannelResponse> {
    return await this.publicationService.getPublicationsByPlanChannel(request);
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdRequest,
  ): Promise<GetPublicationsByPlanIdResponse> {
    const publications = await this.publicationService.getPublicationsByPlanId(
      request,
    );
    const success = { publications } as GetPublicationsByPlanIdSuccessResponse;
    if (publications) {
      return {
        success,
      };
    } else {
      return {
        error: {
          code: GetPublicationsByPlanIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequest,
  ): Promise<UpdatePublicationByIdResponse> {
    const success = await this.publicationService.updatePublicationById({
      ...request,
    });
    if (success) {
      return {
        success,
      };
    } else {
      return {
        error: {
          code: UpdatePublicationByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequest,
  ): Promise<DeletePublicationByIdResponse> {
    return await this.publicationService.deletePublicationById({
      id: request.id,
      isDeleted: true,
    });
  }

  async restorePublicationById(
    request: RestorePublicationByIdRequest,
  ): Promise<RestorePublicationByIdResponse> {
    return await this.publicationService.restorePublicationById({
      id: request.id,
      isDeleted: false,
    });
  }

  async publishPublicationById(
    request: PublishPublicationByIdRequest,
  ): Promise<PublishPublicationByIdResponse> {
    return await this.publicationService.createPublishTask(request);
  }
}
