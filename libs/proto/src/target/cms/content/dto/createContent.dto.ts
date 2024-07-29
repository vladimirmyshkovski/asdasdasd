import {
  CreateContentErrorResponse,
  ErrorCode,
  CreateContentRequest,
  CreateContentResponse
} from '../content.pb';

export class CreateContentRequestDto implements CreateContentRequest {
  raw: string;
}

export class CreateContentSuccessResponseDto implements CreateContentSuccessResponseDto {
  id: string;
}

export class CreateContentErrorResponseDto implements CreateContentErrorResponse {
  code: ErrorCode;
  message: string;
}

export class CreateContentResponseDto implements CreateContentResponse {
  success?: CreateContentSuccessResponseDto;
  error?: CreateContentErrorResponseDto;
}
