import {
  CreateTelegramChannelsArgs,
  CreateTelegramChannelsReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  CreateTelegramChannelsErrorResponse,
  CreateTelegramChannelsSuccessResponse,
  CreateTelegramChannelsRequest,
  CreateTelegramChannelsResponse,
  TelegramChannelServiceErrorCode,
  Channel,
  TelegramChannelResponse,
} from '@kvads/proto/src/target/telegram/channel.pb';

export class CreateTelegramChannelsRequestDto
  implements CreateTelegramChannelsRequest
{
  account: string;
  channels: ChannelDto[];
}

export class ChannelDto implements Channel {
  appId: string;
  username: string;
  raw: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class CreateTelegramChannelsInputDto
  implements CreateTelegramChannelsArgs
{
  account: string;
  data: unknown;
}

type CreateTelegramChannelsReturnDto = CreateTelegramChannelsReturns[number];

export class CreateTelegramChannelsOutputDto
  implements CreateTelegramChannelsReturnDto
{
  id: string;
}

export class CreateTelegramChannelsSuccessResponseDto
  implements CreateTelegramChannelsSuccessResponse
{
  channels: TelegramChannelResponse[];
}

export class TelegramChannelResponseDto implements TelegramChannelResponse {
  username: string;
  id: string;
}

export class CreateTelegramChannelsErrorResponseDto
  implements CreateTelegramChannelsErrorResponse
{
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class CreateTelegramChannelsResponseDto
  implements CreateTelegramChannelsResponse
{
  success?: CreateTelegramChannelsSuccessResponseDto | undefined;
  error?: CreateTelegramChannelsErrorResponseDto | undefined;
}
