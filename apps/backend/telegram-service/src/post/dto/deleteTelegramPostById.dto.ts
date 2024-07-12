import {
  DeleteTelegramPostByIdErrorResponse,
  DeleteTelegramPostByIdErrorResponse_ErrorCode,
  DeleteTelegramPostByIdRequest,
  DeleteTelegramPostByIdResponse,
  DeleteTelegramPostByIdSuccessResponse,
} from '../post.pb';

export class DeleteTelegramPostByIdRequestDto
  implements DeleteTelegramPostByIdRequest
{
  id: string;
  readonly isDeleted: boolean = true;
}

export class DeleteTelegramPostByIdSuccessResponseDto
  implements DeleteTelegramPostByIdSuccessResponse
{
  id: string;
}

export class DeleteTelegramPostByIdErrorResponseDto
  implements DeleteTelegramPostByIdErrorResponse
{
  code: DeleteTelegramPostByIdErrorResponse_ErrorCode;
  message: string;
}

export class DeleteTelegramPostByIdResponseDto
  implements DeleteTelegramPostByIdResponse
{
  success?: DeleteTelegramPostByIdSuccessResponseDto;
  error?: DeleteTelegramPostByIdErrorResponseDto;
}
