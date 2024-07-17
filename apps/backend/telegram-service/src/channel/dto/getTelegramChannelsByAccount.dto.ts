import {
  GetTelegramChannelsByAccountArgs,
  GetTelegramChannelsByAccountReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  GetTelegramChannelsByAccountErrorResponse,
  GetTelegramChannelsByAccountErrorResponse_ErrorCode,
  GetTelegramChannelsByAccountRequest,
  GetTelegramChannelsByAccountResponse,
  GetTelegramChannelsByAccountSuccessResponse,
} from '@kvads/proto/src/target/telegram/channel.pb';

class AppDto {
  id: string;
}

type GetTelegramChannelsByAccountChannel =
  GetTelegramChannelsByAccountReturns[number];

export class GetTelegramChannelsByAccountRequestDto
  implements GetTelegramChannelsByAccountRequest
{
  account: string;
}

export class GetTelegramChannelsByAccountInputDto
  implements GetTelegramChannelsByAccountArgs
{
  account: string;
}

export class GetTelegramChannelsByAccountOutputDto
  implements GetTelegramChannelsByAccountChannel
{
  id: string;
  app: AppDto;
  username: string;
  account: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class GetTelegramChannelsByAccountSuccessResponseDto
  implements GetTelegramChannelsByAccountSuccessResponse
{
  channels: {
    id: string;
    app: AppDto;
    username: string;
    account: string;
    selected: boolean;
    channelId: string;
    accessHash: string;
    appId: string;
  }[];
}

export class GetTelegramChannelsByAccountErrorResponseDto
  implements GetTelegramChannelsByAccountErrorResponse
{
  message: string;
  code: GetTelegramChannelsByAccountErrorResponse_ErrorCode;
}

export class GetTelegramChannelsByAccountResponseDto
  implements GetTelegramChannelsByAccountResponse
{
  success?: GetTelegramChannelsByAccountSuccessResponseDto | undefined;
  error?: GetTelegramChannelsByAccountErrorResponseDto | undefined;
}
