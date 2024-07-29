import {
  CreatePublicationErrorResponse,
  CreatePublicationErrorResponse_ErrorCode,
  CreatePublicationRequest,
  CreatePublicationResponse,
  CreatePublicationSuccessResponse
} from '../publication.pb';
import { IsDate, IsString, IsUUID } from 'class-validator';

export class CreatePublicationRequestDto implements CreatePublicationRequest {
  @IsUUID()
  channelId: string;

  @IsUUID()
  contentId: string;

  @IsUUID()
  planId: string;

  @IsUUID()
  postId: string;

  @IsString()
  startDate: string;

  @IsString()
  endDate: string;
  /*
  @IsString()
  content: string;

  @IsString()
  text: string;

  @IsArray()
  tags: string[];
  */
}

export class CreatePublicationSuccessResponseDto implements CreatePublicationSuccessResponse {
  @IsUUID()
  id: string;
}

export class CreatePublicationErrorResponseDto implements CreatePublicationErrorResponse {
  // @IsNumber()
  code: CreatePublicationErrorResponse_ErrorCode;

  // @IsString()
  message: string;
}

export class CreatePublicationResponseDto implements CreatePublicationResponse {
  success?: CreatePublicationSuccessResponseDto;
  error?: CreatePublicationErrorResponseDto;
}
