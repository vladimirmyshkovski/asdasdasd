import { IsInt, IsOptional, Min } from 'class-validator';
import {
  ContentServiceErrorCode,
  GetContentByIdSuccessResponse,
  ListContentsErrorResponse,
  ListContentsRequest,
  ListContentsResponse,
  ListContentsSuccessResponse,
} from '@proto/cms/content/content.pb';

export class ListContentsRequestDto implements ListContentsRequest {
  @IsOptional()
  @IsInt()
  @Min(0)
  offset?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;
}

export class ListContentsSuccessResponseDto implements ListContentsSuccessResponse {
  contents: GetContentByIdSuccessResponse[];
}

export class ListContentsErrorResponseDto implements ListContentsErrorResponse {
  code: ContentServiceErrorCode;
  message: string;
}

export class ListContentsResponseDto implements ListContentsResponse {
  success?: ListContentsSuccessResponseDto;
  error?: ListContentsErrorResponseDto;
}
