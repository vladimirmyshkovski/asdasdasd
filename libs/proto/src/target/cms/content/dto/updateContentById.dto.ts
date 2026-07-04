import {
  ContentServiceErrorCode,
  UpdateContentByIdErrorResponse,
  UpdateContentByIdRequest,
  UpdateContentByIdResponse,
  UpdateContentByIdSuccessResponse,
} from '../content.pb';
import { IsString, IsUUID } from 'class-validator';

export class UpdateContentByIdRequestDto implements UpdateContentByIdRequest {
  @IsUUID()
  id: string;

  raw: string;

  @IsString()
  versionId: string;
}

export class UpdateContentByIdSuccessResponseDto implements UpdateContentByIdSuccessResponse {
  @IsUUID()
  id: string;

  raw: string;

  @IsString()
  versionId: string;
}

export class UpdateContentByIdErrorResponseDto implements UpdateContentByIdErrorResponse {
  code: ContentServiceErrorCode;

  message: string;
}

export class UpdateContentByIdResponseDto implements UpdateContentByIdResponse {
  success?: UpdateContentByIdSuccessResponseDto;

  error?: UpdateContentByIdErrorResponseDto;
}
