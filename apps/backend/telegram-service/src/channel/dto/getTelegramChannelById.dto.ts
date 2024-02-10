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
} from '../channel.pb';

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
  account: string;
  raw: unknown;
}

export class GetTelegramChannelByIdSuccessResponseDto
  implements GetTelegramChannelByIdSuccessResponse
{
  id: string;
  username: string;
  account: string;
  raw: string;
  selected: boolean;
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
