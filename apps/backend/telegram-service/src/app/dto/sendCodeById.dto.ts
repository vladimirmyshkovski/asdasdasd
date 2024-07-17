import {
  SendCodeByIdErrorResponse,
  SendCodeByIdErrorResponse_SendCodeByIdErrorCode,
  SendCodeByIdRequest,
  SendCodeByIdResponse,
  SendCodeByIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class SendCodeByIdRequestDto implements SendCodeByIdRequest {
  id: string;
}

export class SendCodeByIdSuccessResponseDto
  implements SendCodeByIdSuccessResponse
{
  sent: boolean;
}

export class SendCodeByIdInputDto implements SendCodeByIdRequestDto {
  id: string;
}

export class SendCodeByIdOutputDto implements SendCodeByIdSuccessResponseDto {
  sent: boolean;
}

class SendCodeByIdErrorResponseDto implements SendCodeByIdErrorResponse {
  code: SendCodeByIdErrorResponse_SendCodeByIdErrorCode;
  message: string;
}

export class SendCodeByIdResponseDto implements SendCodeByIdResponse {
  success?: SendCodeByIdSuccessResponseDto;
  error?: SendCodeByIdErrorResponseDto;
}
