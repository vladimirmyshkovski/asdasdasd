import {
  VerifyCodeByIdErrorResponse,
  VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode,
  VerifyCodeByIdRequest,
  VerifyCodeByIdResponse,
  VerifyCodeByIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class VerifyCodeByIdRequestDto implements VerifyCodeByIdRequest {
  id: string;
  code: string;
}

class VerifyCodeByIdSuccessResponseDto
  implements VerifyCodeByIdSuccessResponse
{
  verified: boolean;
}

export class VerifyCodeByIdInputDto implements VerifyCodeByIdRequestDto {
  id: string;
  code: string;
}

export class VerifyCodeByIdOutputDto
  implements VerifyCodeByIdSuccessResponseDto
{
  verified: boolean;
}

class VerifyCodeByIdErrorResponseDto implements VerifyCodeByIdErrorResponse {
  code: VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode;
  message: string;
}

export class VerifyCodeByIdResponseDto implements VerifyCodeByIdResponse {
  success?: VerifyCodeByIdSuccessResponseDto;
  error?: VerifyCodeByIdErrorResponseDto;
}
