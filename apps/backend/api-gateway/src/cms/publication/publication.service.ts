import { getLogger } from '@kvads/common-module';
import {
  CreatePublicationRequestDto,
  CreatePublicationResponseDto,
  DeletePublicationByIdRequestDto,
  DeletePublicationByIdResponseDto,
  GetPublicationByIdRequestDto,
  GetPublicationByIdResponseDto,
  GetPublicationStatusRequestDto,
  GetPublicationStatusResponseDto,
  GetPublicationsByChannelIdRequestDto,
  GetPublicationsByChannelIdResponseDto,
  GetPublicationsByPlanIdRequestDto,
  GetPublicationsByPlanIdResponseDto,
  PublishPublicationByIdRequestDto,
  PublishPublicationByIdResponseDto,
  ResendPublicationByIdRequestDto,
  ResendPublicationByIdResponseDto,
  UpdatePublicationByIdRequestDto,
  UpdatePublicationByIdResponseDto,
} from '@proto/cms/publication/dto';
import {
  PUBLICATION_SERVICE_NAME,
  PublicationServiceClient,
  PublicationServiceErrorCode,
} from '@proto/cms/publication/publication.pb';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { getPublicationServiceError } from './publication.helper';
import { parseGRPCResponse } from '../../common/helpers';
import { wrapGrpcServiceWithMetadata } from '../../common/correlation-id';

// @Logger()
@Injectable()
export class PublicationService implements OnModuleInit {
  private publicationGRPCService: PublicationServiceClient;
  private readonly logger = getLogger('PublicationService');
  constructor(
    @Inject(PUBLICATION_SERVICE_NAME) private publicationClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.publicationGRPCService = wrapGrpcServiceWithMetadata(
      this.publicationClient.getService<PublicationServiceClient>(
        PUBLICATION_SERVICE_NAME,
      ),
    );
  }

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationResponseDto> {
    try {
      const response = this.publicationGRPCService.createPublication(request);
      const { success, error } = await parseGRPCResponse(response);
      if (success) {
        return { success };
      } else if (error) {
        throw getPublicationServiceError(error);
      }
      throw getPublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      throw getPublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdResponseDto> {
    const response = this.publicationGRPCService.updatePublicationById({
      ...request,
    });
    const { success } = await parseGRPCResponse(response);
    return { success };
  }

  async getPublicationById(
    request: GetPublicationByIdRequestDto,
  ): Promise<GetPublicationByIdResponseDto> {
    const response = this.publicationGRPCService.getPublicationById(request);
    const { success, error } = await parseGRPCResponse(response);
    if (success) {
      return {
        success,
      };
    } else if (error) {
      throw getPublicationServiceError(error);
    }
    throw getPublicationServiceError({
      code: PublicationServiceErrorCode.UNRECOGNIZED,
    });
  }

  async resendPublicationById(
    request: ResendPublicationByIdRequestDto,
  ): Promise<ResendPublicationByIdResponseDto> {
    const response = this.publicationGRPCService.resendPublicationById(request);
    const { success, error } = await parseGRPCResponse(response);
    if (success) {
      return { success };
    }
    throw getPublicationServiceError(
      error ?? {
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      },
    );
  }

  async getPublicationStatus(
    request: GetPublicationStatusRequestDto,
  ): Promise<GetPublicationStatusResponseDto> {
    const response = this.publicationGRPCService.getPublicationStatus(request);
    const { success, error } = await parseGRPCResponse(response);
    if (success) {
      return { success };
    }
    throw getPublicationServiceError(
      error ?? {
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      },
    );
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdRequestDto,
  ): Promise<GetPublicationsByPlanIdResponseDto> {
    const response =
      this.publicationGRPCService.getPublicationsByPlanId(request);

    const { success, error } = await parseGRPCResponse(response);
    if (success) {
      return {
        success,
      };
    } else if (error) {
      throw getPublicationServiceError(error);
    }
    throw getPublicationServiceError({
      code: PublicationServiceErrorCode.UNRECOGNIZED,
    });
  }

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdRequestDto,
  ): Promise<GetPublicationsByChannelIdResponseDto> {
    const response =
      this.publicationGRPCService.getPublicationsByChannelId(request);

    const { success, error } = await parseGRPCResponse(response);
    if (success) {
      return {
        success,
      };
    } else if (error) {
      return { error };
    }
    throw getPublicationServiceError({
      code: PublicationServiceErrorCode.UNRECOGNIZED,
    });
  }

  async publishPublicationById(
    request: PublishPublicationByIdRequestDto,
  ): Promise<PublishPublicationByIdResponseDto> {
    const response =
      this.publicationGRPCService.publishPublicationById(request);
    const { success, error } = await parseGRPCResponse(response);
    if (success) {
      return {
        success,
      };
    } else if (error) {
      throw getPublicationServiceError(error);
    }
    throw getPublicationServiceError({
      code: PublicationServiceErrorCode.UNRECOGNIZED,
    });
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequestDto,
  ): Promise<DeletePublicationByIdResponseDto> {
    const response = this.publicationGRPCService.deletePublicationById(request);
    const { success, error } = await parseGRPCResponse(response);
    if (success) {
      return {
        success,
      };
    } else if (error) {
      throw getPublicationServiceError(error);
    }
    throw getPublicationServiceError({
      code: PublicationServiceErrorCode.UNRECOGNIZED,
    });
  }
}
