import {
  UpdatePublicationByIdErrorResponse,
  UpdatePublicationByIdErrorResponse_ErrorCode,
  UpdatePublicationByIdRequest,
  UpdatePublicationByIdResponse,
  UpdatePublicationByIdSuccessResponse
} from '../publication.pb';
import { IsNumber, IsString, IsUUID } from 'class-validator';

export class UpdatePublicationByIdRequestDto implements UpdatePublicationByIdRequest {
  id: string;
  channelId?: string | undefined;
  contentId: string;
  planId: string;
  postId: string;
  startAt: string;
  endAt: string;
  status: string;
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
  code: UpdatePublicationByIdErrorResponse_ErrorCode;

  @IsString()
  message: string;
}

export class UpdatePublicationByIdResponseDto implements UpdatePublicationByIdResponse {
  success?: UpdatePublicationByIdSuccessResponseDto;
  error?: UpdatePublicationByIdErrorResponseDto;
}
