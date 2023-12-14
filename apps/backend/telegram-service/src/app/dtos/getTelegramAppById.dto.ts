import type {
  GetTelegramAppByIdArgs,
  GetTelegramAppByIdReturns,
} from '../../../edgeql/queries';
import type {
  GetTelegramAppByIdErrorResponse,
  GetTelegramAppByIdErrorResponse_ErrorCode,
  GetTelegramAppByIdRequest,
  GetTelegramAppByIdResponse,
  GetTelegramAppByIdSuccessResponse,
} from '../app.pb';

export class GetTelegramAppByIdInputDto implements GetTelegramAppByIdArgs {
  id: string;
}

export class GetTelegramAppByIdOutputDto
  implements NonNullable<GetTelegramAppByIdReturns>
{
  name: string;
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
  name: string;
  account: string;
  apiHash: string;
  apiId: number;
  password: string;
  sessionString: string;
  phone: string;
  active: boolean;
}

export class GetTelegramAppByIdErrorResponseDto
  implements GetTelegramAppByIdErrorResponse
{
  code: GetTelegramAppByIdErrorResponse_ErrorCode;
  message: string;
}

export class GetTelegramAppByIdResponseDto
  implements GetTelegramAppByIdResponse
{
  success?: GetTelegramAppByIdSuccessResponseDto;
  error?: GetTelegramAppByIdErrorResponseDto;
}
