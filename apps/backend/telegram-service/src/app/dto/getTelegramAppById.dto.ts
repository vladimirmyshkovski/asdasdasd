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
} from '@kvads/proto/target/telegram/app.pb';

export class GetTelegramAppByIdInputDto implements GetTelegramAppByIdArgs {
  id: string;
  // Phase 1 (T2.3): optional for backward compat. Phase 2 will make required.
  organizationId?: string;
}

export class GetTelegramAppByIdOutputDto implements NonNullable<GetTelegramAppByIdReturns> {
  organizationId: string;
  apiHash: string;
  apiId: string;
  password: string;
  sessionString: string;
  phone: string;
  active: boolean;
}

export class GetTelegramAppByIdRequestDto implements GetTelegramAppByIdRequest {
  id: string;
  organizationId: string;
}

export class GetTelegramAppByIdSuccessResponseDto implements GetTelegramAppByIdSuccessResponse {
  id: string;
  organizationId: string;
  apiHash: string;
  apiId: string;
  password: string;
  sessionString: string;
  phone: string;
  active: boolean;
}

export class GetTelegramAppByIdErrorResponseDto implements GetTelegramAppByIdErrorResponse {
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class GetTelegramAppByIdResponseDto implements GetTelegramAppByIdResponse {
  success?: GetTelegramAppByIdSuccessResponseDto;
  error?: GetTelegramAppByIdErrorResponseDto;
}
