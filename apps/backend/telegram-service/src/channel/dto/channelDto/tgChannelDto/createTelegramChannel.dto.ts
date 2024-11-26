import {
  CreateTelegramChannelArgs,
  CreateTelegramChannelReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  CreateTelegramChannelErrorResponse,
  CreateTelegramChannelRequest,
  CreateTelegramChannelResponse,
  CreateTelegramChannelSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class CreateTelegramChannelInputDto
  implements CreateTelegramChannelArgs
{
  appId: string;
  username: string;
  raw: unknown;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class CreateTelegramChannelOutputDto
  implements CreateTelegramChannelReturns
{
  id: string;
}

export class CreateTelegramChannelRequestDto
  implements CreateTelegramChannelRequest
{
  appId: string;
  username: string;
  title: string;
  about: string;
}

export class CreateTelegramChannelSuccessResponseDto
  implements CreateTelegramChannelSuccessResponse
{
  id: string;
}

export class CreateTelegramChannelErrorResponseDto
  implements CreateTelegramChannelErrorResponse
{
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class CreateTelegramChannelResponseDto
  implements CreateTelegramChannelResponse
{
  error?: CreateTelegramChannelErrorResponseDto;
  success?: CreateTelegramChannelSuccessResponseDto;
}
