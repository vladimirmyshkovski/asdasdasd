import {
  GetContentByIdErrorResponse,
  ErrorCode,
  GetContentByIdRequest,
  GetContentByIdResponse,
  GetContentByIdSuccessResponse
} from '../content.pb';
import { IsString, IsUUID } from 'class-validator';

export class GetContentByIdRequestDto implements GetContentByIdRequest {
  id: string;
}

export class GetContentByIdSuccessResponseDto implements GetContentByIdSuccessResponse {
  @IsUUID()
  id: string;

  @IsString()
  raw: string;

  @IsString()
  versionId: string;

  @IsString()
  prev: string;

  @IsString()
  next: string;
}

export class GetContentByIdErrorResponseDto implements GetContentByIdErrorResponse {
  code: ErrorCode;
  message: string;
}

export class GetContentByIdResponseDto implements GetContentByIdResponse {
  success?: GetContentByIdSuccessResponseDto;
  error?: GetContentByIdErrorResponseDto;
}
