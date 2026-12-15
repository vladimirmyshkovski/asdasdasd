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
  // Bootstrap lookup for internal callers (cms-service); external callers pass it.
  organizationId?: string;
}

export class GetTelegramChannelByIdInputDto implements GetTelegramChannelByIdArgs {
  id: string;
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
  autoImportEnabled: boolean | null;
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
  autoImportEnabled?: boolean;
}

export class GetTelegramChannelByIdErrorResponseDto implements GetTelegramChannelByIdErrorResponse {
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class GetTelegramChannelByIdResponseDto implements GetTelegramChannelByIdResponse {
  success?: GetTelegramChannelByIdSuccessResponseDto | undefined;
  error?: GetTelegramChannelByIdErrorResponseDto | undefined;
}
