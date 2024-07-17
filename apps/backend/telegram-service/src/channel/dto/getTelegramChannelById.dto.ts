import {
  GetTelegramChannelByIdArgs,
  GetTelegramChannelByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  GetTelegramChannelByIdErrorResponse,
  GetTelegramChannelByIdErrorResponse_ErrorCode,
  GetTelegramChannelByIdRequest,
  GetTelegramChannelByIdResponse,
  GetTelegramChannelByIdSuccessResponse,
} from '@kvads/proto/src/target/telegram/channel.pb';

export class GetTelegramChannelByIdRequestDto
  implements GetTelegramChannelByIdRequest
{
  id: string;
}

export class GetTelegramChannelByIdInputDto
  implements GetTelegramChannelByIdArgs
{
  id: string;
}

export class GetTelegramChannelByIdOutputDto
  implements NonNullable<GetTelegramChannelByIdReturns>
{
  id: string;
  app: { id: string };
  account: string;
  username: string;
  raw: unknown;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class GetTelegramChannelByIdSuccessResponseDto
  implements GetTelegramChannelByIdSuccessResponse
{
  id: string;
  username: string;
  app: { id: string };
  account: string;
  raw: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
  appId: string;
}

export class GetTelegramChannelByIdErrorResponseDto
  implements GetTelegramChannelByIdErrorResponse
{
  message: string;
  code: GetTelegramChannelByIdErrorResponse_ErrorCode;
}

export class GetTelegramChannelByIdResponseDto
  implements GetTelegramChannelByIdResponse
{
  success?: GetTelegramChannelByIdSuccessResponseDto | undefined;
  error?: GetTelegramChannelByIdErrorResponseDto | undefined;
}
