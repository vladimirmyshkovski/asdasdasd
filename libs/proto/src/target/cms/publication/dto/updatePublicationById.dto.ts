import { IsDate, IsNumber, IsString, IsUUID } from 'class-validator';
import {
  UpdatePublicationByIdErrorResponse,
  PublicationServiceErrorCode,
  UpdatePublicationByIdRequest,
  UpdatePublicationByIdResponse,
  UpdatePublicationByIdSuccessResponse
} from '../publication.pb';
import { PublicationStatus } from '../../cms.interfaces';
export class UpdatePublicationByIdRequestDto implements UpdatePublicationByIdRequest {
  @IsUUID()
  id: string;

  @IsUUID()
  channelId: string;

  @IsUUID()
  contentId: string;

  @IsUUID()
  planId: string;

  @IsUUID()
  postId: string;

  startAt: string;

  endAt: string;

  status: string;
}

export class UpdatePublicationByIdInputDto {
  @IsUUID()
  id: string;

  @IsUUID()
  channelId: string;

  @IsUUID()
  contentId: string;

  @IsUUID()
  planId: string;

  @IsUUID()
  postId: string;

  @IsDate()
  startAt: Date;

  @IsDate()
  endAt: Date;

  status: PublicationStatus;
}

export class UpdatePublicationByIdOutputDto {
  @IsUUID()
  id: string;
}

export class UpdatePublicationByIdSuccessResponseDto
  extends UpdatePublicationByIdOutputDto
  implements UpdatePublicationByIdSuccessResponse {}

export class UpdatePublicationByIdErrorResponseDto implements UpdatePublicationByIdErrorResponse {
  @IsNumber()
  code: PublicationServiceErrorCode;

  @IsString()
  message: string;
}

export class UpdatePublicationByIdResponseDto implements UpdatePublicationByIdResponse {
  success?: UpdatePublicationByIdSuccessResponseDto;
  error?: UpdatePublicationByIdErrorResponseDto;
}
