import {
  GetTelegramChannelByIdArgs,
  GetTelegramChannelByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  GetTelegramChannelByIdErrorResponse,
  GetTelegramChannelByIdRequest,
  GetTelegramChannelByIdResponse,
  GetTelegramChannelByIdSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/target/telegram/channel.pb';

export class GetTelegramChannelByIdRequestDto implements GetTelegramChannelByIdRequest {
  id: string;
  // T2.3 Phase 3: optional for backward compat.
  organizationId?: string;
}

export class GetTelegramChannelByIdInputDto implements GetTelegramChannelByIdArgs {
  id: string;
  // T2.3 Phase 3: optional for backward compat.
  organizationId?: string;
}

export class GetTelegramChannelByIdOutputDto implements NonNullable<GetTelegramChannelByIdReturns> {
  id: string;
  app: { id: string };
  organizationId: string;
  username: string;
  raw: unknown;
  selected: boolean;
  channelId: string;
  accessHash: string;
}

export class GetTelegramChannelByIdSuccessResponseDto implements GetTelegramChannelByIdSuccessResponse {
  id: string;
  username: string;
  app: { id: string };
  organizationId: string;
  raw: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
  appId: string;
}

export class GetTelegramChannelByIdErrorResponseDto implements GetTelegramChannelByIdErrorResponse {
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class GetTelegramChannelByIdResponseDto implements GetTelegramChannelByIdResponse {
  success?: GetTelegramChannelByIdSuccessResponseDto | undefined;
  error?: GetTelegramChannelByIdErrorResponseDto | undefined;
}
