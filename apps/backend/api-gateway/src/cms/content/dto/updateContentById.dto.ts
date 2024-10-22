import {
  UpdateContentByIdErrorResponse,
  ContentServiceErrorCode,
  UpdateContentByIdRequest,
  UpdateContentByIdResponse,
} from '@kvads/proto/dist/target/cms/content/content.pb';
import { IsString, IsUUID } from 'class-validator';

export class UpdateContentByIdRequestDto implements UpdateContentByIdRequest {
  @IsUUID()
  id: string;
  raw: string;

  @IsString()
  versionId: string;
}

export class UpdateContentByIdSuccessResponseDto
  implements UpdateContentByIdSuccessResponseDto
{
  @IsUUID()
  id: string;
}

export class UpdateContentByIdErrorResponseDto
  implements UpdateContentByIdErrorResponse
{
  code: ContentServiceErrorCode;
  message: string;
}

export class UpdateContentByIdResponseDto implements UpdateContentByIdResponse {
  success?: UpdateContentByIdSuccessResponseDto;
  error?: UpdateContentByIdErrorResponseDto;
}
