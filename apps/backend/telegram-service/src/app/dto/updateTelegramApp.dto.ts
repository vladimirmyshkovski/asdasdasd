import type {
  UpdateTelegramAppArgs,
  UpdateTelegramAppReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import type {
  TelegramAppServiceErrorCode,
  UpdateTelegramAppErrorResponse,
  UpdateTelegramAppRequest,
  UpdateTelegramAppResponse,
  UpdateTelegramAppSuccessResponse,
} from '@kvads/proto/target/telegram/app.pb';

export class UpdateTelegramAppRequestDto implements UpdateTelegramAppRequest {
  id: string;
  organizationId: string;
  /** Empty or absent fields keep the stored values. */
  phone?: string;
  apiId?: string;
  apiHash?: string;
  password?: string;
}

export class UpdateTelegramAppValuesDto implements UpdateTelegramAppArgs {
  id: string;
  organizationId: string;
  phone: string;
  apiId: string;
  apiHash: string;
  password: string;
  sessionString: string;
  active: boolean;
}

export class UpdateTelegramAppOutputDto implements NonNullable<UpdateTelegramAppReturns> {
  id: string;
}

export class UpdateTelegramAppSuccessResponseDto implements UpdateTelegramAppSuccessResponse {
  id: string;
  phone: string;
  apiId: string;
  apiHash: string;
  active: boolean;
}

export class UpdateTelegramAppErrorResponseDto implements UpdateTelegramAppErrorResponse {
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class UpdateTelegramAppResponseDto implements UpdateTelegramAppResponse {
  success?: UpdateTelegramAppSuccessResponseDto;
  error?: UpdateTelegramAppErrorResponseDto;
}
