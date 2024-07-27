import { IsNumber, IsUUID } from 'class-validator';
import type { GetTelegramAppsCountByAccountArgs } from '../../../edgeql/queries';
import type {
  GetTelegramAppsCountByAccountRequest,
  GetTelegramAppsCountByAccountResponse,
  GetTelegramAppsCountByAccountSuccessResponse,
  GetTelegramAppsCountByAccountErrorResponse,
  GetTelegramAppsCountByAccountErrorResponse_ErrorCode,
} from '@kvads/proto/dist/target/telegram/app.pb';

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
  code: GetTelegramAppsCountByAccountErrorResponse_ErrorCode;
}

export class GetTelegramAppsCountByAccountResponseDto
  implements GetTelegramAppsCountByAccountResponse
{
  success?: GetTelegramAppsCountByAccountSuccessResponseDto;
  error?: GetTelegramAppsCountByAccountErrorResponseDto;
}
