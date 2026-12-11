import {
  SetTelegramAppConnectionStateErrorResponse,
  SetTelegramAppConnectionStateRequest,
  SetTelegramAppConnectionStateResponse,
  SetTelegramAppConnectionStateSuccessResponse,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/target/telegram/app.pb';

/**
 * Manual control over the MTProto connection of an application.
 *
 * The connection of a listening application is kept alive on purpose:
 * frequent connect/disconnect cycles are what Telegram reacts to. The user
 * decides when the connection is closed or opened again.
 */
export class SetTelegramAppConnectionStateRequestDto implements SetTelegramAppConnectionStateRequest {
  id: string;
  organizationId: string;
  /** connected | disconnected | reconnected */
  state: string;
}

export class SetTelegramAppConnectionStateSuccessResponseDto implements SetTelegramAppConnectionStateSuccessResponse {
  id: string;
  state: string;
  connected: boolean;
}

export class SetTelegramAppConnectionStateErrorResponseDto implements SetTelegramAppConnectionStateErrorResponse {
  code: TelegramAppServiceErrorCode;
  message: string;
}

export class SetTelegramAppConnectionStateResponseDto implements SetTelegramAppConnectionStateResponse {
  success?: SetTelegramAppConnectionStateSuccessResponseDto | undefined;
  error?: SetTelegramAppConnectionStateErrorResponseDto | undefined;
}
