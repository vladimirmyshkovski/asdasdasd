import {
  ContentServiceErrorCode,
  GetContentByIdSuccessResponse,
  GetContentsErrorResponse,
  GetContentsRequest,
  GetContentsResponse,
  GetContentsSuccessResponse,
} from "../content.pb";
import { Type } from "class-transformer";
import { IsNumber, IsOptional } from "class-validator";

export class GetContentsRequestDto implements GetContentsRequest {
  organizationId?: string;
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  offset?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;
}

export class GetContentsSuccessResponseDto implements GetContentsSuccessResponse {
  contents: GetContentByIdSuccessResponse[] = [];
}

export class GetContentsErrorResponseDto implements GetContentsErrorResponse {
  code: ContentServiceErrorCode;
  message: string;
}

export class GetContentsResponseDto implements GetContentsResponse {
  success?: GetContentsSuccessResponseDto;
  error?: GetContentsErrorResponseDto;
}
