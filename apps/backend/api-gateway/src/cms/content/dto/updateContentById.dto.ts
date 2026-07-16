import {
  ContentServiceErrorCode,
  UpdateContentByIdErrorResponse,
  UpdateContentByIdRequest,
  UpdateContentByIdResponse,
} from '@proto/cms/content/content.pb';
import { IsString, IsUUID } from 'class-validator';

export class UpdateContentByIdRequestDto implements UpdateContentByIdRequest {
  @IsUUID()
  id: string;

  // @IsString is required so the global ValidationPipe (whitelist +
  // forbidNonWhitelisted) accepts `raw` in the request body. See
  // createContent.dto.ts for the same pattern.
  @IsString()
  raw: string;

  @IsString()
  versionId: string;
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
