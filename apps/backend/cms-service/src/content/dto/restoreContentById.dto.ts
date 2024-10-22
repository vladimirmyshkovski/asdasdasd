import {
  RestoreContentByIdErrorResponse,
  ContentServiceErrorCode,
  RestoreContentByIdRequest,
  RestoreContentByIdResponse,
} from '@kvads/proto/dist/target/cms/content/content.pb';
import { IsUUID } from 'class-validator';

export class RestoreContentByIdRequestDto implements RestoreContentByIdRequest {
  id: string;
  readonly isDeleted: boolean = false;
}

export class RestoreContentByIdSuccessResponseDto
  implements RestoreContentByIdSuccessResponseDto
{
  @IsUUID()
  id: string;
}

export class RestoreContentByIdErrorResponseDto
  implements RestoreContentByIdErrorResponse
{
  code: ContentServiceErrorCode;
  message: string;
}

export class RestoreContentByIdResponseDto
  implements RestoreContentByIdResponse
{
  success?: RestoreContentByIdSuccessResponseDto;
  error?: RestoreContentByIdErrorResponseDto;
}
