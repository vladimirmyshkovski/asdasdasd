import type {
  DeleteTelegramAppByIdErrorResponse,
  DeleteTelegramAppByIdRequest,
  DeleteTelegramAppByIdResponse,
  DeleteTelegramAppByIdSuccessResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/target/telegram/app.pb';

export class DeleteTelegramAppByIdRequestDto implements DeleteTelegramAppByIdRequest {
  id: string;
  // Phase 1 (T2.3): optional for backward compat. Phase 2 will make required.
  organizationId?: string;
}

export class DeleteTelegramAppByIdSuccessResponseDto implements DeleteTelegramAppByIdSuccessResponse {
  id: string;
}

export class DeleteTelegramAppByIdErrorResponseDto implements DeleteTelegramAppByIdErrorResponse {
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class DeleteTelegramAppByIdResponseDto implements DeleteTelegramAppByIdResponse {
  success?: DeleteTelegramAppByIdSuccessResponseDto;
  error?: DeleteTelegramAppByIdErrorResponseDto;
}
