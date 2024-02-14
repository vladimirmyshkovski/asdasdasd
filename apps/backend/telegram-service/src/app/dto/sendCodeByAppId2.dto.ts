/*
import {
  SendCodeByAppIdRequest,
  SendCodeByAppIdResponse,
  SendCodeByAppIdErrorResponse,
  SendCodeByAppIdSuccessResponse,
  SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode,
} from '../app.pb';

export class SendCodeByAppIdInputDto implements SendCodeByAppIdRequest {
  id: string;
  code: string;
}

export class SendCodeByAppIdOutputDto
  implements SendCodeByAppIdSuccessResponse
{
  phoneCodeHash: string;
  isCodeViaApp: boolean;
}

export class SendCodeByAppIdSuccessResponseDto extends SendCodeByAppIdOutputDto {}

export class SendCodeByAppIdRequestDto implements SendCodeByAppIdRequest {
  id: string;
  code: string;
}

export class SendCodeByAppIdErrorResponseDto
  implements SendCodeByAppIdErrorResponse
{
  code: SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode;
  message: string;
}

export class SendCodeByAppIdResponseDto implements SendCodeByAppIdResponse {
  error?: SendCodeByAppIdErrorResponseDto;
  success?: SendCodeByAppIdSuccessResponseDto;
}
*/
