import {
  CreateTelegramChannelsArgs,
  CreateTelegramChannelsReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  SetAdminedPublicChannelsErrorResponse,
  SetAdminedPublicChannelsSuccessResponse,
  SetAdminedPublicChannelsRequest,
  SetAdminedPublicChannelsResponse,
  TelegramChannelServiceErrorCode,
  Channel,
  TelegramChannelResponse,
} from '@kvads/proto/src/target/telegram/channel.pb';

export class SetAdminedPublicChannelsRequestDto
  implements SetAdminedPublicChannelsRequest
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
  //account: string;
  data: unknown;
}

type CreateTelegramChannelsReturnDto = CreateTelegramChannelsReturns[number];

export class CreateTelegramChannelsOutputDto
  implements CreateTelegramChannelsReturnDto
{
  id: string;
}

export class SetAdminedPublicChannelsSuccessResponseDto
  implements SetAdminedPublicChannelsSuccessResponse
{
  channels: TelegramChannelResponse[];
}

export class TelegramChannelResponseDto implements TelegramChannelResponse {
  username: string;
  id: string;
}

export class SetAdminedPublicChannelsErrorResponseDto
  implements SetAdminedPublicChannelsErrorResponse
{
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class SetAdminedPublicChannelsResponseDto
  implements SetAdminedPublicChannelsResponse
{
  success?: SetAdminedPublicChannelsSuccessResponseDto | undefined;
  error?: SetAdminedPublicChannelsErrorResponseDto | undefined;
}
