import {
  GetContentByIdErrorResponse,
  ContentServiceErrorCode,
  GetContentByIdRequest,
  GetContentByIdResponse,
  MessageContent,
  GetContentByIdSuccessResponse,
} from '@kvads/proto/dist/target/cms/content/content.pb';
import { IsString, IsUUID } from 'class-validator';

export class GetContentByIdRequestDto implements GetContentByIdRequest {
  id: string;
}

export class GetContentByIdSuccessResponseDto
  // eslint-disable-next-line prettier/prettier
  implements GetContentByIdSuccessResponse
{
  @IsUUID()
  id: string;

  @IsString()
  raw: string;

  @IsString()
  versionId: string;

  @IsString()
  prev?: string;

  @IsString()
  next?: string;
}

export class GetContentByIdErrorResponseDto
  // eslint-disable-next-line prettier/prettier
  implements GetContentByIdErrorResponse
{
  code: ContentServiceErrorCode;
  message: string;
}

export class GetContentByIdResponseDto implements GetContentByIdResponse {
  success?: GetContentByIdSuccessResponseDto;
  error?: GetContentByIdErrorResponseDto;
}

export class MessageContentDto implements MessageContent {
  prev: string;
  id: string;
  text: string;
  url: string;
}
