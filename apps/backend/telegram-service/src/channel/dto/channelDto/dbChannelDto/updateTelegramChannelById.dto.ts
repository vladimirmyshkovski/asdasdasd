import {
  UpdateTelegramChannelByIdArgs,
  UpdateTelegramChannelByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  TelegramChannelServiceErrorCode,
  UpdateTelegramChannelByIdErrorResponse,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
  UpdateTelegramChannelByIdSuccessResponse,
} from '@kvads/proto/target/telegram/channel.pb';

export class UpdateTelegramChannelByIdInputDto implements UpdateTelegramChannelByIdArgs {
  id: string;
  appId: string;
  username: string;
  organizationId: string;
  raw: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
  /**
   * Optional: turns the auto-import of the channel on/off. When absent the
   * current value is kept.
   */
  autoImportEnabled?: boolean;
}

export class UpdateTelegramChannelByIdOutputDto implements NonNullable<UpdateTelegramChannelByIdReturns> {
  id: string;
}

export class UpdateTelegramChannelByIdRequestDto implements UpdateTelegramChannelByIdRequest {
  id: string;
  appId: string;
  organizationId: string;
  username: string;
  raw: string;
  selected: boolean;
  channelId: string;
  accessHash: string;
  /** Optional: turns the auto-import of the channel on/off. */
  autoImportEnabled?: boolean;
}

export class UpdateTelegramChannelByIdSuccessResponseDto implements UpdateTelegramChannelByIdSuccessResponse {
  id: string;
}

export class UpdateTelegramChannelByIdErrorResponseDto implements UpdateTelegramChannelByIdErrorResponse {
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class UpdateTelegramChannelByIdResponseDto implements UpdateTelegramChannelByIdResponse {
  success?: UpdateTelegramChannelByIdSuccessResponseDto | undefined;
  error?: UpdateTelegramChannelByIdErrorResponseDto | undefined;
}
