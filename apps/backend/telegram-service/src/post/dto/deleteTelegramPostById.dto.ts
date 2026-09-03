import {
  DeleteTelegramPostByIdErrorResponse,
  TelegramPostServiceErrorCode,
  DeleteTelegramPostByIdRequest,
  DeleteTelegramPostByIdResponse,
  DeleteTelegramPostByIdSuccessResponse,
} from '@kvads/proto/target/telegram/post.pb';
export class DeleteTelegramPostByIdRequestDto
  implements DeleteTelegramPostByIdRequest
{
  id: string;
  organizationId?: string;
}
export class DeleteTelegramPostByIdSuccessResponseDto implements DeleteTelegramPostByIdSuccessResponse {
  id: string;
}

export class DeleteTelegramPostByIdErrorResponseDto implements DeleteTelegramPostByIdErrorResponse {
  code: TelegramPostServiceErrorCode;
  message: string;
}

export class DeleteTelegramPostByIdResponseDto implements DeleteTelegramPostByIdResponse {
  success?: DeleteTelegramPostByIdSuccessResponseDto;
  error?: DeleteTelegramPostByIdErrorResponseDto;
}
