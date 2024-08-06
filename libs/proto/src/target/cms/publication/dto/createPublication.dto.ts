import {
  CreatePublicationErrorResponse,
  PublicationServiceErrorCode,
  CreatePublicationRequest,
  CreatePublicationResponse,
  CreatePublicationSuccessResponse
} from '../publication.pb';
import { IsDate, IsNumber, IsString, IsUUID } from 'class-validator';

export class CreatePublicationRequestDto implements CreatePublicationRequest {
  @IsUUID()
  planId: string;

  @IsUUID()
  contentId: string;

  @IsUUID()
  channelId: string | undefined;

  @IsUUID()
  postId: string | undefined;

  @IsString()
  startDate?: string;

  @IsString()
  endDate?: string;
  /*
  @IsString()
  content: string;

  @IsString()
  text: string;

  @IsArray()
  tags: string[];
  */
}
export class CreatePublicationInputDto extends CreatePublicationRequestDto {
  @IsDate()
  startAt: Date;

  @IsDate()
  endAt: Date;
}

export class CreatePublicationSuccessResponseDto implements CreatePublicationSuccessResponse {
  @IsUUID()
  id: string;
}

export class CreatePublicationOutputDto {
  @IsUUID()
  id: string;
}

export class CreatePublicationErrorResponseDto implements CreatePublicationErrorResponse {
  @IsNumber()
  code: PublicationServiceErrorCode;

  @IsString()
  message: string;
}

export class CreatePublicationResponseDto implements CreatePublicationResponse {
  success?: CreatePublicationSuccessResponseDto;
  error?: CreatePublicationErrorResponseDto;
}
