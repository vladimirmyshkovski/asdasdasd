import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  CreatePublicationErrorResponse_ErrorCode,
  DeletePublicationByIdErrorResponse_ErrorCode,
  DeletePublicationByIdRequest,
  DeletePublicationByIdResponse,
  GetPublicationByIdErrorResponse_ErrorCode,
  GetPublicationsByPlanIdErrorResponse_ErrorCode,
  PUBLICATION_SERVICE_NAME,
  PublicationServiceClient,
  PublishPublicationByIdErrorResponse_ErrorCode,
  PublishPublicationByIdRequest,
  PublishPublicationByIdResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';
import {
  CreatePublicationRequestDto,
  CreatePublicationResponseDto,
  GetPublicationByIdRequestDto,
  GetPublicationByIdResponseDto,
  GetPublicationsByPlanIdRequestDto,
  GetPublicationsByPlanIdResponseDto,
} from './dto';
import { GraphQLError } from 'graphql';

@Injectable()
export class PublicationService implements OnModuleInit {
  private publicationGRPCService: PublicationServiceClient;
  constructor(
    @Inject(PUBLICATION_SERVICE_NAME) private publicationClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.publicationGRPCService =
      this.publicationClient.getService<PublicationServiceClient>(
        PUBLICATION_SERVICE_NAME,
      );
  }

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationResponseDto> {
    try {
      console.log('request in createPublication', request);
      const response = this.publicationGRPCService.createPublication({
        ...request,
        // contentId: 'asdasdsadsadasdasdasdasdasd',
        // contentId: 'zxczxczxczxczxcxzczxczxczxczxczxc',
      });
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success };
      } else if (error) {
        if (
          error.code ==
          CreatePublicationErrorResponse_ErrorCode.INVALID_START_DATE
        ) {
          throw new BadRequestException(
            `Invalid start date ${request.startDate} or ${request.endDate}`,
          );
        } else if (
          error.code ==
          CreatePublicationErrorResponse_ErrorCode.INVALID_END_DATE
        ) {
          throw new BadRequestException(
            `Invalid end date ${request.startDate} or ${request.endDate}`,
          );
        } else if (
          error.code ===
          CreatePublicationErrorResponse_ErrorCode.PLAN_DOES_NOT_EXIST
        ) {
          throw new NotFoundException(
            `Plan with id ${request.planId} does not exist`,
          );
        } else if (
          error.code ===
          CreatePublicationErrorResponse_ErrorCode.POST_DOES_NOT_EXIST
        ) {
          throw new NotFoundException(
            `Post with id ${request.postId} does not exist`,
          );
        } else if (
          error.code === CreatePublicationErrorResponse_ErrorCode.UNRECOGNIZED
        ) {
          throw new BadRequestException(`Unexpected behavior`);
        }
        throw new BadGatewayException(
          `Critical Error. Can't parse error response of 'gRPC' service.`,
        );
      } else {
        throw new BadGatewayException(
          `Critical Error. Not 'success' and not 'error' in the response of 'gRPC' service.`,
        );
      }
    } catch (error) {
      console.error('error', error);
      throw new GraphQLError(`Critical Error.`);
    }
  }

  async getPublicationById(
    request: GetPublicationByIdRequestDto,
  ): Promise<GetPublicationByIdResponseDto> {
    const response = this.publicationGRPCService.getPublicationById(request);
    const { success, error } = await firstValueFrom(response);
    if (success) {
      return {
        id: request.id,
        postId: '',
        content: { id: '' }, // success?.post as GetPublicationByIdResponseDto['content'],
        plan: { id: '' }, // success?.post as GetPublicationByIdResponseDto['plan'],
        status: success?.status,
        startDate: success?.startDate,
        endDate: success?.endDate,
      };
    } else if (error) {
      if (
        error.code ==
        GetPublicationByIdErrorResponse_ErrorCode.PUBLICATION_NOT_EXIST
      ) {
        throw new NotFoundException(
          `Publication by id ${request.id} not found`,
        );
      } else if (
        error.code === GetPublicationByIdErrorResponse_ErrorCode.UNRECOGNIZED
      ) {
        throw new BadGatewayException(`Unexpected behavior`);
      }
      throw new BadGatewayException(
        `Critical Error. Can't parse error response of 'gRPC' service.`,
      );
    } else {
      throw new BadGatewayException(
        `Critical Error. Not 'success' and not 'error' in the response of 'gRPC' service.`,
      );
    }
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdRequestDto,
  ): Promise<GetPublicationsByPlanIdResponseDto> {
    const response =
      this.publicationGRPCService.getPublicationsByPlanId(request);

    const { success, error } = await firstValueFrom(response);
    if (success) {
      return {
        publications: success.publications,
      };
    } else if (error) {
      if (
        error.code ==
        GetPublicationsByPlanIdErrorResponse_ErrorCode.PLAN_DOES_NOT_EXIST
      ) {
        throw new NotFoundException(`Plan with id ${request.planId} not found`);
      } else if (
        error.code ===
        GetPublicationsByPlanIdErrorResponse_ErrorCode.UNRECOGNIZED
      ) {
        throw new BadGatewayException(`Unexpected behavior`);
      }
      throw new BadGatewayException(
        `Critical Error. Can't parse error response of 'gRPC' service.`,
      );
    } else {
      throw new BadGatewayException(
        `Critical Error. Not 'success' and not 'error' in the response of 'gRPC' service.`,
      );
    }
  }

  async publishPublicationById(
    request: PublishPublicationByIdRequest,
  ): Promise<PublishPublicationByIdResponse> {
    const response =
      this.publicationGRPCService.publishPublicationById(request);
    const { success, error } = await firstValueFrom(response);
    if (success) {
      return {
        success,
      };
    } else if (error) {
      if (
        error.code ==
        PublishPublicationByIdErrorResponse_ErrorCode.PUBLICATION_NOT_EXIST
      ) {
        throw new NotFoundException(
          `Publication with id ${request.id} not found`,
        );
      } else if (
        error.code ===
        PublishPublicationByIdErrorResponse_ErrorCode.UNRECOGNIZED
      ) {
        throw new BadGatewayException(`Unexpected behavior`);
      }
      throw new BadGatewayException(
        `Critical Error. Can't parse error response of 'gRPC' service.`,
      );
    } else {
      throw new BadGatewayException(
        `Critical Error. Not 'success' and not 'error' in the response of 'gRPC' service.`,
      );
    }
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequest,
  ): Promise<DeletePublicationByIdResponse> {
    const response = this.publicationGRPCService.deletePublicationById(request);
    const { success, error } = await firstValueFrom(response);
    if (success) {
      return {
        success,
      };
    } else if (error) {
      if (
        error.code ==
        DeletePublicationByIdErrorResponse_ErrorCode.DOES_NOT_EXIST
      ) {
        throw new NotFoundException(
          `Publication with id ${request.id} not found`,
        );
      } else if (
        error.code === DeletePublicationByIdErrorResponse_ErrorCode.UNRECOGNIZED
      ) {
        throw new BadGatewayException(`Unexpected behavior`);
      }
      throw new BadGatewayException(
        `Critical Error. Can't parse error response of 'gRPC' service.`,
      );
    } else {
      throw new BadGatewayException(
        `Critical Error. Not 'success' and not 'error' in the response of 'gRPC' service.`,
      );
    }
  }
}
