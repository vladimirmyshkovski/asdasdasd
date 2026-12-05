import {
  TelegramAppServiceErrorCode,
  VerifyCodeByIdErrorResponse,
  VerifyCodeByIdRequest,
  VerifyCodeByIdResponse,
  VerifyCodeByIdSuccessResponse,
} from '@kvads/proto/target/telegram/app.pb';

export class VerifyCodeByIdRequestDto implements VerifyCodeByIdRequest {
  id: string;
  code: string;
  // Phase 2 (T2.3): optional for backward compat. Phase 3 will make required.
  organizationId: string;
}

class VerifyCodeByIdSuccessResponseDto implements VerifyCodeByIdSuccessResponse {
  verified: boolean;
}

export class VerifyCodeByIdInputDto implements VerifyCodeByIdRequestDto {
  id: string;
  code: string;
  organizationId: string;
}

export class VerifyCodeByIdOutputDto implements VerifyCodeByIdSuccessResponseDto {
  verified: boolean;
}

class VerifyCodeByIdErrorResponseDto implements VerifyCodeByIdErrorResponse {
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class VerifyCodeByIdResponseDto implements VerifyCodeByIdResponse {
  success?: VerifyCodeByIdSuccessResponseDto;
  error?: VerifyCodeByIdErrorResponseDto;
}
