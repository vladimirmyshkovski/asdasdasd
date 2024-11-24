import type {
  DeleteTelegramAppByIdErrorResponse,
  DeleteTelegramAppByIdRequest,
  DeleteTelegramAppByIdResponse,
  DeleteTelegramAppByIdSuccessResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class DeleteTelegramAppByIdRequestDto
  implements DeleteTelegramAppByIdRequest
{
  id: string;
}

export class DeleteTelegramAppByIdSuccessResponseDto
  implements DeleteTelegramAppByIdSuccessResponse
{
  id: string;
}

export class DeleteTelegramAppByIdErrorResponseDto
  implements DeleteTelegramAppByIdErrorResponse
{
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class DeleteTelegramAppByIdResponseDto
  implements DeleteTelegramAppByIdResponse
{
  success?: DeleteTelegramAppByIdSuccessResponseDto;
  error?: DeleteTelegramAppByIdErrorResponseDto;
}
