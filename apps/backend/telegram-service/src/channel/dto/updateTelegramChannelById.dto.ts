import {
  UpdateTelegramChannelByIdArgs,
  UpdateTelegramChannelByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  UpdateTelegramChannelByIdErrorResponse,
  UpdateTelegramChannelByIdErrorResponse_ErrorCode,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
  UpdateTelegramChannelByIdSuccessResponse,
} from '@kvads/proto/src/target/telegram/channel.pb';

export class UpdateTelegramChannelByIdInputDto
  implements UpdateTelegramChannelByIdArgs
{
  id: string;
  appId: string;
  username: string;
  account: string;
  raw: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class UpdateTelegramChannelByIdOutputDto
  implements NonNullable<UpdateTelegramChannelByIdReturns>
{
  id: string;
}

export class UpdateTelegramChannelByIdRequestDto
  implements UpdateTelegramChannelByIdRequest
{
  id: string;
  appId: string;
  account: string;
  username: string;
  raw: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class UpdateTelegramChannelByIdSuccessResponseDto
  implements UpdateTelegramChannelByIdSuccessResponse
{
  id: string;
}

export class UpdateTelegramChannelByIdErrorResponseDto
  implements UpdateTelegramChannelByIdErrorResponse
{
  code: UpdateTelegramChannelByIdErrorResponse_ErrorCode;
  message: string;
}

export class UpdateTelegramChannelByIdResponseDto
  implements UpdateTelegramChannelByIdResponse
{
  success?: UpdateTelegramChannelByIdSuccessResponseDto | undefined;
  error?: UpdateTelegramChannelByIdErrorResponseDto | undefined;
}
