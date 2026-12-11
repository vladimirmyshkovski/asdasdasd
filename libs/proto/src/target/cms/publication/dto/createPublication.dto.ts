import {
  CreatePublicationErrorResponse,
  PublicationServiceErrorCode,
  CreatePublicationRequest,
  CreatePublicationResponse,
  CreatePublicationSuccessResponse,
} from "../publication.pb";
import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export const PUBLICATION_STATUSES = [
  "Archived",
  "Created",
  "Planned",
  "Published",
] as const;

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
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsIn(PUBLICATION_STATUSES)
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
