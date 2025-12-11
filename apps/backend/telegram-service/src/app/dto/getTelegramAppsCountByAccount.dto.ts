import { IsNumber, IsUUID } from 'class-validator';
import type { GetTelegramAppsCountByAccountArgs } from '@apps/backend/telegram-service/edgeql/queries';
import type {
  GetTelegramAppsCountByAccountRequest,
  GetTelegramAppsCountByAccountResponse,
  GetTelegramAppsCountByAccountSuccessResponse,
  GetTelegramAppsCountByAccountErrorResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';
import { TelegramAppService } from '../app.service';

export class GetTelegramAppsCountByAccountOutputDto {
  @IsNumber()
  count: number;
}

export class GetTelegramAppsCountByAccountIntputDto
  implements GetTelegramAppsCountByAccountArgs
{
  @IsUUID()
  account: string;
}

export class GetTelegramAppsCountByAccountRequestDto
  implements GetTelegramAppsCountByAccountRequest
{
  account: string;
}

export class GetTelegramAppsCountByAccountSuccessResponseDto
  implements GetTelegramAppsCountByAccountSuccessResponse
{
  count: number;
}

export class GetTelegramAppsCountByAccountErrorResponseDto
  implements GetTelegramAppsCountByAccountErrorResponse
{
  message: string;
  code: TelegramAppServiceErrorCode;
}

export class GetTelegramAppsCountByAccountResponseDto
  implements GetTelegramAppsCountByAccountResponse
{
  success?: GetTelegramAppsCountByAccountSuccessResponseDto;
  error?: GetTelegramAppsCountByAccountErrorResponseDto;
}
