import {
  SendCodeByAppIdErrorResponse,
  SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode,
  SendCodeByAppIdRequest,
  SendCodeByAppIdResponse,
  SendCodeByAppIdSuccessResponse,
} from '../auth.pb';

export class SendCodeByAppIdRequestDto implements SendCodeByAppIdRequest {
  id: string;
  // Phase 2 (T2.3): optional for backward compat. Phase 3 will make required.
  organizationId: string;
}

export class SendCodeByAppIdSuccessResponseDto implements SendCodeByAppIdSuccessResponse {
  sent: boolean;
}

export class SendCodeByAppIdInputDto implements SendCodeByAppIdRequestDto {
  id: string;
  organizationId: string;
}

export class SendCodeByAppIdOutputDto implements SendCodeByAppIdSuccessResponseDto {
  sent: boolean;
}

class SendCodeByAppIdErrorResponseDto implements SendCodeByAppIdErrorResponse {
  code: SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode;
  message: string;
}

export class SendCodeByAppIdResponseDto implements SendCodeByAppIdResponse {
  success?: SendCodeByAppIdSuccessResponseDto;
  error?: SendCodeByAppIdErrorResponseDto;
}
