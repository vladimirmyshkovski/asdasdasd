import {
  RestoreTelegramPostByIdErrorResponse,
  RestoreTelegramPostByIdErrorResponse_ErrorCode,
  RestoreTelegramPostByIdRequest,
  RestoreTelegramPostByIdResponse,
  RestoreTelegramPostByIdSuccessResponse,
} from '../post.pb';

export class RestoreTelegramPostByIdRequestDto
  implements RestoreTelegramPostByIdRequest
{
  id: string;
  readonly isDeleted: boolean = false;
}

export class RestoreTelegramPostByIdSuccessResponseDto
  implements RestoreTelegramPostByIdSuccessResponse
{
  id: string;
}

export class RestoreTelegramPostByIdErrorResponseDto
  implements RestoreTelegramPostByIdErrorResponse
{
  code: RestoreTelegramPostByIdErrorResponse_ErrorCode;
  message: string;
}

export class RestoreTelegramPostByIdResponseDto
  implements RestoreTelegramPostByIdResponse
{
  success?: RestoreTelegramPostByIdSuccessResponseDto;
  error?: RestoreTelegramPostByIdErrorResponseDto;
}
