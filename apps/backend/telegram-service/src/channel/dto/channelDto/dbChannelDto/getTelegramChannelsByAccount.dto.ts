import {
  GetTelegramChannelsByAccountArgs,
  GetTelegramChannelsByAccountReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  GetTelegramChannelsByAccountErrorResponse,
  GetTelegramChannelsByAccountRequest,
  GetTelegramChannelsByAccountResponse,
  GetTelegramChannelsByAccountSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/src/target/telegram/channel.pb';

class AppDto {
  id: string;
}

type GetTelegramChannelsByAccountChannel =
  GetTelegramChannelsByAccountReturns[number];

export class GetTelegramChannelsByAccountRequestDto implements GetTelegramChannelsByAccountRequest {
  organizationId: string;
}

export class GetTelegramChannelsByAccountInputDto implements GetTelegramChannelsByAccountArgs {
  organizationId: string;
}

export class GetTelegramChannelsByAccountOutputDto implements GetTelegramChannelsByAccountChannel {
  id: string;
  app: AppDto;
  username: string;
  organizationId: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class GetTelegramChannelsByAccountSuccessResponseDto implements GetTelegramChannelsByAccountSuccessResponse {
  channels: {
    id: string;
    app: AppDto;
    username: string;
    organizationId: string;
    selected: boolean;
    channelId: string;
    accessHash: string;
  }[];
}

export class GetTelegramChannelsByAccountErrorResponseDto implements GetTelegramChannelsByAccountErrorResponse {
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class GetTelegramChannelsByAccountResponseDto implements GetTelegramChannelsByAccountResponse {
  success?: GetTelegramChannelsByAccountSuccessResponseDto | undefined;
  error?: GetTelegramChannelsByAccountErrorResponseDto | undefined;
}
