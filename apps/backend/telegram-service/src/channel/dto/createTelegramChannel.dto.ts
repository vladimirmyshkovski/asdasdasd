import {
  CreateTelegramChannelArgs,
  CreateTelegramChannelReturns,
} from '@apps/backend/telegram-service/edgeql/queries';

import {
  CreateTelegramChannelErrorResponse,
  CreateTelegramChannelSuccessResponse,
  CreateTelegramChannelRequest,
  CreateTelegramChannelResponse,
  CreateTelegramChannelErrorResponse_ErrorCode,
} from '../channel.pb';

export class CreateTelegramChannelRequestDto
  implements CreateTelegramChannelRequest
{
  account: string;
  username: string;
  raw: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class CreateTelegramChannelInputDto
  implements CreateTelegramChannelArgs
{
  username: string;
  account: string;
  raw: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class CreateTelegramChannelOutputDto
  implements CreateTelegramChannelReturns
{
  id: string;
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

  code: CreateTelegramChannelErrorResponse_ErrorCode;
}

export class CreateTelegramChannelResponseDto
  implements CreateTelegramChannelResponse
{
  success?: CreateTelegramChannelSuccessResponseDto | undefined;
  error?: CreateTelegramChannelErrorResponseDto | undefined;
}
