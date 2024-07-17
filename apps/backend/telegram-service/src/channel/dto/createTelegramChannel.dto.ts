import {
  CreateTelegramChannelsArgs,
  CreateTelegramChannelsReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  CreateTelegramChannelsErrorResponse,
  CreateTelegramChannelsSuccessResponse,
  CreateTelegramChannelsRequest,
  CreateTelegramChannelsResponse,
  CreateTelegramChannelsErrorResponse_ErrorCode,
  Channel,
  ChannelResponse,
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
  channelsRespons: ChannelResponse[];
}

export class ChannelResponseDto implements ChannelResponse {
  username: string;
  id: string;
}

export class CreateTelegramChannelsErrorResponseDto
  implements CreateTelegramChannelsErrorResponse
{
  message: string;
  code: CreateTelegramChannelsErrorResponse_ErrorCode;
}

export class CreateTelegramChannelsResponseDto
  implements CreateTelegramChannelsResponse
{
  success?: CreateTelegramChannelsSuccessResponseDto | undefined;
  error?: CreateTelegramChannelsErrorResponseDto | undefined;
}
