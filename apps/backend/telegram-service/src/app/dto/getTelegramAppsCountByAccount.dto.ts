import { IsNumber, IsUUID } from 'class-validator';
import type { GetTelegramAppsCountByAccountArgs } from '@apps/backend/telegram-service/edgeql/queries';
import type {
  GetTelegramAppsCountByAccountRequest,
  GetTelegramAppsCountByAccountResponse,
  GetTelegramAppsCountByAccountSuccessResponse,
  GetTelegramAppsCountByAccountErrorResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/src/target/telegram/app.pb';

export class GetTelegramAppsCountByAccountOutputDto {
  @IsNumber()
  count: number;
}

export class GetTelegramAppsCountByAccountIntputDto implements GetTelegramAppsCountByAccountArgs {
  @IsUUID()
  organizationId: string;
}

export class GetTelegramAppsCountByAccountRequestDto implements GetTelegramAppsCountByAccountRequest {
  organizationId: string;
}

export class GetTelegramAppsCountByAccountSuccessResponseDto implements GetTelegramAppsCountByAccountSuccessResponse {
  count: number;
}

export class GetTelegramAppsCountByAccountErrorResponseDto implements GetTelegramAppsCountByAccountErrorResponse {
  message: string;
  code: TelegramAppServiceErrorCode;
}

export class GetTelegramAppsCountByAccountResponseDto implements GetTelegramAppsCountByAccountResponse {
  success?: GetTelegramAppsCountByAccountSuccessResponseDto;
  error?: GetTelegramAppsCountByAccountErrorResponseDto;
}
