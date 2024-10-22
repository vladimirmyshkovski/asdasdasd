import {
  CreateContentErrorResponse,
  CreateContentRequest,
  CreateContentResponse,
  ContentServiceErrorCode,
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
  code: ContentServiceErrorCode;
  message: string;
}

export class CreateContentResponseDto implements CreateContentResponse {
  success?: CreateContentSuccessResponseDto;
  error?: CreateContentErrorResponseDto;
}
