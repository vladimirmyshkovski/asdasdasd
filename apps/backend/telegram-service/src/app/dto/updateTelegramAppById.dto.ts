import type {
  UpdateTelegramAppByIdRequest,
  UpdateTelegramAppByIdResponse,
  UpdateTelegramAppByIdErrorResponse,
  UpdateTelegramAppByIdSuccessResponse,
  UpdateTelegramAppByIdErrorResponse_ErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class UpdateTelegramAppByIdRequestDto
  implements UpdateTelegramAppByIdRequest
{
  id: string;
  password?: string;
  sessionString?: string;
  phoneCodeHash?: string;
  active?: boolean;
}

export class UpdateTelegramAppByIdInputDto extends UpdateTelegramAppByIdRequestDto {}

export class UpdateTelegramAppByIdSuccessResponseDto
  implements UpdateTelegramAppByIdSuccessResponse
{
  id: string;
}

export class UpdateTelegramAppByIdErrorResponseDto
  implements UpdateTelegramAppByIdErrorResponse
{
  code: UpdateTelegramAppByIdErrorResponse_ErrorCode;
  message: string;
}

export class UpdateTelegramAppByIdResponseDto
  implements UpdateTelegramAppByIdResponse
{
  success?: UpdateTelegramAppByIdSuccessResponseDto;
  error?: UpdateTelegramAppByIdErrorResponseDto;
}

export class UpdateTelegramAppByIdOutputDto extends UpdateTelegramAppByIdSuccessResponseDto {}
