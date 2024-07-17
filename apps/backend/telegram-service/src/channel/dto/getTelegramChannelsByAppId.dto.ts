import {
  GetTelegramChannelsByAppIdArgs,
  GetTelegramChannelsByAppIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  GetTelegramChannelsByAppIdErrorResponse,
  GetTelegramChannelsByAppIdErrorResponse_ErrorCode,
  GetTelegramChannelsByAppIdRequest,
  GetTelegramChannelsByAppIdResponse,
  GetTelegramChannelsByAppIdSuccessResponse,
} from '@kvads/proto/src/target/telegram/channel.pb';

type GetTelegramChannelsByAppIdChannel =
  GetTelegramChannelsByAppIdReturns[number];

export class GetTelegramChannelsByAppIdRequestDto
  implements GetTelegramChannelsByAppIdRequest
{
  appId: string;
}

export class GetTelegramChannelsByAppIdInputDto
  implements GetTelegramChannelsByAppIdArgs
{
  appId: string;
}

export class GetTelegramChannelsByAppIdOutputDto
  implements GetTelegramChannelsByAppIdChannel
{
  id: string;
  app: { id: string };
  username: string;
  account: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class GetTelegramChannelsByAppIdSuccessResponseDto
  implements GetTelegramChannelsByAppIdSuccessResponse
{
  channels: {
    id: string;
    app: { id: string };
    username: string;
    account: string;
    selected: boolean;
    channelId: string;
    accessHash: string;
  }[];
}

export class GetTelegramChannelsByAppIdErrorResponseDto
  implements GetTelegramChannelsByAppIdErrorResponse
{
  message: string;
  code: GetTelegramChannelsByAppIdErrorResponse_ErrorCode;
}

export class GetTelegramChannelsByAppIdResponseDto
  implements GetTelegramChannelsByAppIdResponse
{
  success?: GetTelegramChannelsByAppIdSuccessResponseDto | undefined;
  error?: GetTelegramChannelsByAppIdErrorResponseDto | undefined;
}
