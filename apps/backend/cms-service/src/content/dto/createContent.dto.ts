import {
  CreateContentErrorResponse,
  CreateContentErrorResponse_ErrorCode,
  CreateContentRequest,
  CreateContentResponse,
} from '@kvads/proto/dist/target/cms/content/content.pb';

export class CreateContentRequestDto implements CreateContentRequest {
  raw: string;
}

export class CreateContentSuccessResponseDto
  implements CreateContentSuccessResponseDto
{
  id: string;
}

export class CreateContentErrorResponseDto
  implements CreateContentErrorResponse
{
  code: CreateContentErrorResponse_ErrorCode;
  message: string;
}

export class CreateContentResponseDto implements CreateContentResponse {
  success?: CreateContentSuccessResponseDto;
  error?: CreateContentErrorResponseDto;
}
