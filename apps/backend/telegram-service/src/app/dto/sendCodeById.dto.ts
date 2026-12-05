import {
  SendCodeByIdErrorResponse,
  SendCodeByIdRequest,
  SendCodeByIdResponse,
  SendCodeByIdSuccessResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/target/telegram/app.pb';

export class SendCodeByIdRequestDto implements SendCodeByIdRequest {
  id: string;
  // Phase 2 (T2.3): optional for backward compat. Phase 3 will make required.
  organizationId: string;
}

export class SendCodeByIdSuccessResponseDto implements SendCodeByIdSuccessResponse {
  sent: boolean;
}

export class SendCodeByIdInputDto implements SendCodeByIdRequestDto {
  id: string;
  organizationId: string;
}

export class SendCodeByIdOutputDto implements SendCodeByIdSuccessResponseDto {
  sent: boolean;
}

class SendCodeByIdErrorResponseDto implements SendCodeByIdErrorResponse {
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class SendCodeByIdResponseDto implements SendCodeByIdResponse {
  success?: SendCodeByIdSuccessResponseDto;
  error?: SendCodeByIdErrorResponseDto;
}
