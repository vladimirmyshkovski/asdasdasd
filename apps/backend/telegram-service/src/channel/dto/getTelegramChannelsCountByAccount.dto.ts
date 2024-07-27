import {
  GetTelegramChannelsByAccountArgs,
  GetTelegramChannelsCountByAccountArgs,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  GetTelegramChannelsByAccountErrorResponse,
  GetTelegramChannelsByAccountErrorResponse_ErrorCode,
  GetTelegramChannelsByAccountResponse,
  GetTelegramChannelsByAccountSuccessResponse,
  GetTelegramChannelsCountByAccountErrorResponse,
  GetTelegramChannelsCountByAccountErrorResponse_ErrorCode,
  GetTelegramChannelsCountByAccountRequest,
  GetTelegramChannelsCountByAccountResponse,
  GetTelegramChannelsCountByAccountSuccessResponse,
} from '@kvads/proto/src/target/telegram/channel.pb';
import { IsNumber, IsUUID } from 'class-validator';

export class GetTelegramChannelsCountByAccountRequestDto
  implements GetTelegramChannelsCountByAccountRequest
{
  @IsUUID()
  account: string;
}

export class GetTelegramChannelsCountByAccountInputDto
  implements GetTelegramChannelsCountByAccountArgs
{
  @IsUUID()
  account: string;
}

export class GetTelegramChannelsCountByAccountOutputDto {
  @IsNumber()
  count: number;
}

export class GetTelegramChannelsCountByAccountSuccessResponseDto
  implements GetTelegramChannelsCountByAccountSuccessResponse
{
  count: number;
}

export class GetTelegramChannelsCountByAccountErrorResponseDto
  implements GetTelegramChannelsCountByAccountErrorResponse
{
  message: string;
  code: GetTelegramChannelsCountByAccountErrorResponse_ErrorCode;
}

export class GetTelegramChannelsCountByAccountResponseDto
  implements GetTelegramChannelsCountByAccountResponse
{
  success?: GetTelegramChannelsCountByAccountSuccessResponseDto | undefined;
  error?: GetTelegramChannelsCountByAccountErrorResponseDto | undefined;
}
