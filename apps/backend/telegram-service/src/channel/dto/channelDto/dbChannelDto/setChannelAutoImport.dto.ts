import {
  SetChannelAutoImportErrorResponse,
  SetChannelAutoImportRequest,
  SetChannelAutoImportResponse,
  SetChannelAutoImportSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/target/telegram/channel.pb';

/**
 * Turns the auto-import of a channel on/off.
 *
 * When enabled, every new message (or album) of the channel produces a
 * publication in cms-service. The flag is persisted on the channel, so it
 * survives restarts of the service.
 */
export class SetChannelAutoImportRequestDto implements SetChannelAutoImportRequest {
  id: string;
  organizationId: string;
  enabled: boolean;
}

export class SetChannelAutoImportSuccessResponseDto implements SetChannelAutoImportSuccessResponse {
  id: string;
  enabled: boolean;
}

export class SetChannelAutoImportErrorResponseDto implements SetChannelAutoImportErrorResponse {
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class SetChannelAutoImportResponseDto implements SetChannelAutoImportResponse {
  success?: SetChannelAutoImportSuccessResponseDto | undefined;
  error?: SetChannelAutoImportErrorResponseDto | undefined;
}
