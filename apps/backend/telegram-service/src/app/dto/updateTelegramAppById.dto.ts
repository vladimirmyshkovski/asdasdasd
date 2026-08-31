import type {
  UpdateTelegramAppByIdRequest,
  UpdateTelegramAppByIdResponse,
  UpdateTelegramAppByIdErrorResponse,
  UpdateTelegramAppByIdSuccessResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/target/telegram/app.pb';

export class UpdateTelegramAppByIdRequestDto implements UpdateTelegramAppByIdRequest {
  id: string;
  password?: string;
  sessionString?: string;
  phoneCodeHash?: string;
  active?: boolean;
  // Phase 1 (T2.3): optional for backward compat. Phase 2 will make required.
  organizationId?: string;
}

export class UpdateTelegramAppByIdInputDto extends UpdateTelegramAppByIdRequestDto {}

export class UpdateTelegramAppByIdSuccessResponseDto implements UpdateTelegramAppByIdSuccessResponse {
  id: string;
}

export class UpdateTelegramAppByIdErrorResponseDto implements UpdateTelegramAppByIdErrorResponse {
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class UpdateTelegramAppByIdResponseDto implements UpdateTelegramAppByIdResponse {
  success?: UpdateTelegramAppByIdSuccessResponseDto;
  error?: UpdateTelegramAppByIdErrorResponseDto;
}

export class UpdateTelegramAppByIdOutputDto extends UpdateTelegramAppByIdSuccessResponseDto {}
