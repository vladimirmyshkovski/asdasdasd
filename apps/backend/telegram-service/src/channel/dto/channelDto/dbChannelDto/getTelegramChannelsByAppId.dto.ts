import {
  GetTelegramChannelsByAppIdArgs,
  GetTelegramChannelsByAppIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  GetTelegramChannelsByAppIdErrorResponse,
  GetTelegramChannelsByAppIdRequest,
  GetTelegramChannelsByAppIdResponse,
  GetTelegramChannelsByAppIdSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/target/telegram/channel.pb';

type GetTelegramChannelsByAppIdChannel =
  GetTelegramChannelsByAppIdReturns[number];

export class GetTelegramChannelsByAppIdRequestDto implements GetTelegramChannelsByAppIdRequest {
  appId: string;
  // T2.3 Phase 3: optional for backward compat.
  organizationId?: string;
}

export class GetTelegramChannelsByAppIdInputDto implements GetTelegramChannelsByAppIdArgs {
  appId: string;
  // T2.3 Phase 3: optional for backward compat.
  organizationId?: string;
}

export class GetTelegramChannelsByAppIdOutputDto implements GetTelegramChannelsByAppIdChannel {
  id: string;
  app: { id: string };
  username: string;
  organizationId: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class GetTelegramChannelsByAppIdSuccessResponseDto implements GetTelegramChannelsByAppIdSuccessResponse {
  channels: {
    id: string;
    app: { id: string };
    username: string;
    organizationId: string;
    selected: boolean;
    channelId: string;
    accessHash: string;
  }[];
}

export class GetTelegramChannelsByAppIdErrorResponseDto implements GetTelegramChannelsByAppIdErrorResponse {
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class GetTelegramChannelsByAppIdResponseDto implements GetTelegramChannelsByAppIdResponse {
  success?: GetTelegramChannelsByAppIdSuccessResponseDto | undefined;
  error?: GetTelegramChannelsByAppIdErrorResponseDto | undefined;
}
