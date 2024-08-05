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
  DeletePublicationByIdRequest,
  DeletePublicationByIdResponse,
  PUBLICATION_SERVICE_NAME,
  PublicationServiceClient,
  PublicationServiceErrorCode,
  PublishPublicationByIdRequest,
  PublishPublicationByIdResponse,
  GetPublicationsByChannelIdRequest,
  GetPublicationsByChannelIdResponse,
  UpdatePublicationByIdRequest,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';
import {
  CreatePublicationRequestDto,
  CreatePublicationResponseDto,
  GetPublicationByIdRequestDto,
  GetPublicationByIdResponseDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanIdRequestDto,
  GetPublicationsByPlanIdResponseDto,
  UpdatePublicationByIdRequestDto,
  UpdatePublicationByIdResponseDto,
} from '@kvads/proto/dist/target/cms/publication/dto';
import { GraphQLError } from 'graphql';
import { logger } from './publication.logger';

@Injectable()
export class PublicationService implements OnModuleInit {
  private publicationGRPCService: PublicationServiceClient;
  private readonly logger = logger;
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
      this.logger.log('request in createPublication', request);
      const response = this.publicationGRPCService.createPublication({
        ...request,
        // contentId: 'asdasdsadsadasdasdasdasdasd',
        // contentId: 'zxczxczxczxczxcxzczxczxczxczxczxc',
      });
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      } else if (error) {
        if (error.code == PublicationServiceErrorCode.INVALID_START_DATE) {
          throw new BadRequestException(
            `Invalid start date ${request.startDate} or ${request.endDate}`,
          );
        } else if (error.code == PublicationServiceErrorCode.INVALID_END_DATE) {
          throw new BadRequestException(
            `Invalid end date ${request.startDate} or ${request.endDate}`,
          );
        } else if (
          error.code === PublicationServiceErrorCode.PLAN_DOES_NOT_EXIST
        ) {
          throw new NotFoundException(
            `Plan with id ${request.planId} does not exist`,
          );
        } else if (
          error.code === PublicationServiceErrorCode.POST_DOES_NOT_EXIST
        ) {
          throw new NotFoundException(
            `Post with id ${request.postId} does not exist`,
          );
        } else if (error.code === PublicationServiceErrorCode.UNRECOGNIZED) {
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

  async updatePublicationById(
    request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdResponseDto> {
    const response = this.publicationGRPCService.updatePublicationById({
      ...request,
    });
    const { success, error } = await firstValueFrom(response);
    return { success };
  }

  async getPublicationById(
    request: GetPublicationByIdRequestDto,
  ): Promise<GetPublicationByIdResponseDto> {
    const response = this.publicationGRPCService.getPublicationById(request);
    const { success, error } = await firstValueFrom(response);
    if (success) {
      return {
        success,
      };
    } else if (error) {
      if (
        error.code == PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST
      ) {
        throw new NotFoundException(
          `Publication by id ${request.id} not found`,
        );
      } else if (error.code === PublicationServiceErrorCode.UNRECOGNIZED) {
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
        success,
      };
    } else if (error) {
      if (error.code == PublicationServiceErrorCode.PLAN_DOES_NOT_EXIST) {
        throw new NotFoundException(`Plan with id ${request.planId} not found`);
      } else if (error.code === PublicationServiceErrorCode.UNRECOGNIZED) {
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

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdRequest,
  ): Promise<GetPublicationsByChannelIdResponse> {
    const response =
      this.publicationGRPCService.getPublicationsByChannelId(request);

    const { success, error } = await firstValueFrom(response);
    if (success) {
      return {
        success,
      };
    } else if (error) {
      if (error.code == PublicationServiceErrorCode.CHANNEL_DOES_NOT_EXIST) {
        throw new NotFoundException(
          `Channel with id ${request.channelId} not found`,
        );
      } else if (error.code === PublicationServiceErrorCode.UNRECOGNIZED) {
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
        error.code == PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST
      ) {
        throw new NotFoundException(
          `Publication with id ${request.id} not found`,
        );
      } else if (error.code === PublicationServiceErrorCode.UNRECOGNIZED) {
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
        error.code == PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST
      ) {
        throw new NotFoundException(
          `Publication with id ${request.id} not found`,
        );
      } else if (error.code === PublicationServiceErrorCode.UNRECOGNIZED) {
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
