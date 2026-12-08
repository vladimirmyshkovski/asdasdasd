import {
  UpdateContentByIdErrorResponse,
  UpdateContentByIdRequest,
  UpdateContentByIdResponse,
  ContentServiceErrorCode,
} from "../content.pb";
import { IsOptional, IsString, IsUUID } from "class-validator";

export class UpdateContentByIdRequestDto {
  organizationId?: string;
  @IsOptional()
  @IsUUID()
  id?: string;

  // @IsString is required so the global ValidationPipe (whitelist +
  // forbidNonWhitelisted) accepts `raw` in the request body. See
  // createContent.dto.ts for the same pattern.
  @IsString()
  raw: string;

  @IsOptional()
  @IsString()
  versionId?: string;
}

export class UpdateContentByIdSuccessResponseDto implements UpdateContentByIdSuccessResponseDto {
  @IsUUID()
  id: string;
}

export class UpdateContentByIdErrorResponseDto implements UpdateContentByIdErrorResponse {
  code: ContentServiceErrorCode;
  message: string;
}

export class UpdateContentByIdResponseDto implements UpdateContentByIdResponse {
  success?: UpdateContentByIdSuccessResponseDto;
  error?: UpdateContentByIdErrorResponseDto;
}
