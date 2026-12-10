import {
  GetTelegramPostIdsByTgIdsErrorResponse,
  GetTelegramPostIdsByTgIdsRequest,
  GetTelegramPostIdsByTgIdsResponse,
  GetTelegramPostIdsByTgIdsSuccessResponse,
  TelegramPostServiceErrorCode,
} from '@kvads/proto/target/telegram/post.pb';

export class GetTelegramPostIdsByTgIdsRequestDto implements GetTelegramPostIdsByTgIdsRequest {
  /** uuid of the channel in the telegram-service database */
  channelId: string;
  /** telegram message ids of the group */
  tgIds: string[];
  organizationId: string;
}

export class GetTelegramPostIdsByTgIdsSuccessResponseDto implements GetTelegramPostIdsByTgIdsSuccessResponse {
  postIds: string[];
}

export class GetTelegramPostIdsByTgIdsErrorResponseDto implements GetTelegramPostIdsByTgIdsErrorResponse {
  code: TelegramPostServiceErrorCode;
  message: string;
}

export class GetTelegramPostIdsByTgIdsResponseDto implements GetTelegramPostIdsByTgIdsResponse {
  success?: GetTelegramPostIdsByTgIdsSuccessResponseDto | undefined;
  error?: GetTelegramPostIdsByTgIdsErrorResponseDto | undefined;
}
