import {
  CreatePublicationErrorResponse,
  PublicationServiceErrorCode,
  CreatePublicationRequest,
  CreatePublicationResponse,
  CreatePublicationSuccessResponse,
} from "../publication.pb";
import { IsNumber, IsOptional, IsString, IsUUID } from "class-validator";

export class CreatePublicationRequestDto implements CreatePublicationRequest {
  @IsUUID()
  planId: string;

  @IsUUID()
  contentId: string;

  @IsOptional()
  @IsUUID()
  channelId?: string;

  @IsOptional()
  @IsUUID()
  postId?: string;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;

  @IsOptional()
  @IsString()
  status?: string;
  /*
  @IsString()
  content: string;

  @IsString()
  text: string;

  @IsArray()
  tags: string[];
  */
}
export class CreatePublicationInputDto extends CreatePublicationRequestDto {}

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
