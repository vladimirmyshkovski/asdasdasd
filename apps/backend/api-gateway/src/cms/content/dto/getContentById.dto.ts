import {
  GetContentByIdErrorResponse,
  GetContentByIdErrorResponse_ErrorCode,
  GetContentByIdRequest,
  GetContentByIdResponse,
} from '@kvads/proto/dist/target/cms/content/content.pb';
import { IsString, IsUUID } from 'class-validator';

export class GetContentByIdRequestDto implements GetContentByIdRequest {
  id: string;
}

export class GetContentByIdSuccessResponseDto
  implements GetContentByIdSuccessResponseDto
{
  @IsUUID()
  id: string;

  @IsString()
  raw: string;

  @IsString()
  versionId: string;
}

export class GetContentByIdErrorResponseDto
  implements GetContentByIdErrorResponse
{
  code: GetContentByIdErrorResponse_ErrorCode;
  message: string;
}

export class GetContentByIdResponseDto implements GetContentByIdResponse {
  success?: GetContentByIdSuccessResponseDto;
  error?: GetContentByIdErrorResponseDto;
}
