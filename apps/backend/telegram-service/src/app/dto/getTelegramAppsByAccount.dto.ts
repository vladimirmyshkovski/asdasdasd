import { IsUUID } from 'class-validator';
import type {
  GetTelegramAppsByAccountArgs,
  GetTelegramAppsByAccountReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import type {
  GetTelegramAppsByAccountRequest,
  GetTelegramAppsByAccountResponse,
  GetTelegramAppsByAccountSuccessResponse,
  GetTelegramAppsByAccountErrorResponse,
  GetTelegramAppsByAccountApp,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/src/target/telegram/app.pb';

type GetTelegramAppsByAccountReturnsApp =
  GetTelegramAppsByAccountReturns[number];
export class GetTelegramAppsByAccountIntputDto implements GetTelegramAppsByAccountArgs {
  @IsUUID()
  organizationId: string;
}

export class GetTelegramAppsByAccountOutputDto implements GetTelegramAppsByAccountReturnsApp {
  id: string;
  organizationId: string;
  apiHash: string;
  apiId: string;
  password: string;
  phone: string;
  active: boolean;
}

export class GetTelegramAppsByAccountAppDto implements GetTelegramAppsByAccountApp {
  id: string;
  organizationId: string;
  apiHash: string;
  apiId: string;
  password: string;
  phone: string;
  active: boolean;
}

export class GetTelegramAppsByAccountRequestDto implements GetTelegramAppsByAccountRequest {
  organizationId: string;
}

export class GetTelegramAppsByAccountSuccessResponseDto implements GetTelegramAppsByAccountSuccessResponse {
  apps: GetTelegramAppsByAccountAppDto[];
}

export class GetTelegramAppsByAccountErrorResponseDto implements GetTelegramAppsByAccountErrorResponse {
  message: string;
  code: TelegramAppServiceErrorCode;
}

export class GetTelegramAppsByAccountResponseDto implements GetTelegramAppsByAccountResponse {
  success?: GetTelegramAppsByAccountSuccessResponseDto;
  error?: GetTelegramAppsByAccountErrorResponseDto;
}
