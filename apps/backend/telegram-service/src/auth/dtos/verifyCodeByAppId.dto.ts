import {
  VerifyCodeByAppIdErrorResponse,
  VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode,
  VerifyCodeByAppIdRequest,
  VerifyCodeByAppIdResponse,
  VerifyCodeByAppIdSuccessResponse,
} from '../auth.pb';

export class VerifyCodeByAppIdRequestDto implements VerifyCodeByAppIdRequest {
  id: string;
  code: string;
}

class VerifyCodeByAppIdSuccessResponseDto
  implements VerifyCodeByAppIdSuccessResponse
{
  verified: boolean;
}

export class VerifyCodeByAppIdInputDto implements VerifyCodeByAppIdRequestDto {
  id: string;
  code: string;
}

export class VerifyCodeByAppIdOutputDto
  implements VerifyCodeByAppIdSuccessResponseDto
{
  verified: boolean;
}

class VerifyCodeByAppIdErrorResponseDto
  implements VerifyCodeByAppIdErrorResponse
{
  code: VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode;
  message: string;
}

export class VerifyCodeByAppIdResponseDto implements VerifyCodeByAppIdResponse {
  success?: VerifyCodeByAppIdSuccessResponseDto;
  error?: VerifyCodeByAppIdErrorResponseDto;
}
