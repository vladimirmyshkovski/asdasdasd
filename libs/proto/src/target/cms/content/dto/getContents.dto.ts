import {
  ContentServiceErrorCode,
  GetContentByIdSuccessResponse,
  GetContentsErrorResponse,
  GetContentsRequest,
  GetContentsResponse,
  GetContentsSuccessResponse,
} from "../content.pb";

export class GetContentsRequestDto implements GetContentsRequest {
  offset?: number;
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
