import { Controller } from '@nestjs/common';
import {
  PublicationServiceController,
  PublicationServiceControllerMethods,
  GetPublicationByIdRequest,
  GetPublicationByIdResponse,
  GetPublicationsByPlanIdRequest,
  GetPublicationsByPlanIdResponse,
  GetPublicationsByPlanIdSuccessResponse,
  CreatePublicationRequest,
  CreatePublicationResponse,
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
} from './publication.pb';
import { PublicationService } from './publication.service';
import { PublicationDirector } from './builder/publicationDirector';
import { StandartPublicationBuilder } from './builder/standartPublicationBuilder';
import { CreatePublicationRequestDto } from './dto';

@Controller()
@PublicationServiceControllerMethods()
export class PublicationController implements PublicationServiceController {
  constructor(private readonly publicationService: PublicationService) {}

  async createPublication(
    request: CreatePublicationRequest,
  ): Promise<CreatePublicationResponse> {
    const publicationDirector: PublicationDirector = new PublicationDirector();
    const createPublicationRequestDto: CreatePublicationRequestDto =
      publicationDirector.makeStandartPublication(
        new StandartPublicationBuilder(),
        {
          channelId: request.channelId,
          postId: request.postId,
          startDate: request.startDate,
          endDate: request.endDate,
        },
      );

    const success = await this.publicationService.createPublication({
      ...createPublicationRequestDto,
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
    request: GetPublicationByIdRequest,
  ): Promise<GetPublicationByIdResponse> {
    const success = await this.publicationService.getPublicationById(request);
    if (success) {
      return {
        success: {
          ...success,
          content: success.content ? success.content : undefined,
          post: success.post ? success.post : undefined,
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
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdRequest,
  ): Promise<GetPublicationsByPlanIdResponse> {
    const publications = await this.publicationService.getPublicationsByPlanId({
      planId: request.id,
    });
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

  /*
  async getPublicationsByContent(
    request: GetPublicationsByContentRequestDto,
  ): Promise<GetPublicationsByContentResponseDto> {
    const publications = await this.publicationService.getPublicationsByContent(
      request,
    );
    return {
      success: { publications },
    };
  }

  async getPublicationsStatByTags(
    request: GetPublicationsStatByTagsRequestDto,
  ): Promise<GetPublicationsStatByTagsResponseDto> {
    const stat = await this.publicationService.getPublicationsStatByTags(
      request,
    );
    return {
      success: { stat },
    };
  }
  */
}
