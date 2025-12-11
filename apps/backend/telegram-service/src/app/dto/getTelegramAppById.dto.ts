import type {
  GetTelegramAppByIdArgs,
  GetTelegramAppByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import type {
  GetTelegramAppByIdErrorResponse,
  GetTelegramAppByIdRequest,
  GetTelegramAppByIdResponse,
  GetTelegramAppByIdSuccessResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class GetTelegramAppByIdInputDto implements GetTelegramAppByIdArgs {
  id: string;
}

export class GetTelegramAppByIdOutputDto
  implements NonNullable<GetTelegramAppByIdReturns>
{
  account: string;
  apiHash: string;
  apiId: string;
  password: string;
  sessionString: string;
  phone: string;
  active: boolean;
}

export class GetTelegramAppByIdRequestDto implements GetTelegramAppByIdRequest {
  id: string;
}

export class GetTelegramAppByIdSuccessResponseDto
  implements GetTelegramAppByIdSuccessResponse
{
  id: string;
  account: string;
  apiHash: string;
  apiId: string;
  password: string;
  sessionString: string;
  phone: string;
  active: boolean;
}

export class GetTelegramAppByIdErrorResponseDto
  implements GetTelegramAppByIdErrorResponse
{
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class GetTelegramAppByIdResponseDto
  implements GetTelegramAppByIdResponse
{
  success?: GetTelegramAppByIdSuccessResponseDto;
  error?: GetTelegramAppByIdErrorResponseDto;
}
