import type {
  CreateTelegramAppArgs,
  CreateTelegramAppReturns,
} from '../../../edgeql/queries';
import type {
  CreateTelegramAppRequest,
  CreateTelegramAppResponse,
  CreateTelegramAppErrorResponse,
  CreateTelegramAppSuccessResponse,
  CreateTelegramAppErrorResponse_ErrorCode,
} from '../app.pb';

export class CreateTelegramAppInputDto implements CreateTelegramAppArgs {
  account: string;
  phone: string;
  name: string;
  apiId: string;
  apiHash: string;
  password: string;
  sessionString: string;
  phoneCodeHash: string;
}

export class CreateTelegramAppOutputDto implements CreateTelegramAppReturns {
  id: string;
}

export class CreateTelegramAppRequestDto implements CreateTelegramAppRequest {
  account: string;
  phone: string;
  name: string;
  apiId: number;
  apiHash: string;
  password: string;
}

export class CreateTelegramAppErrorResponseDto
  implements CreateTelegramAppErrorResponse
{
  code: CreateTelegramAppErrorResponse_ErrorCode;
  message: string;
}

export class CreateTelegramAppSuccessResponseDto
  implements CreateTelegramAppSuccessResponse
{
  id: string;
}

export class CreateTelegramAppResponseDto implements CreateTelegramAppResponse {
  error?: CreateTelegramAppErrorResponseDto;
  success?: CreateTelegramAppSuccessResponseDto;
}
