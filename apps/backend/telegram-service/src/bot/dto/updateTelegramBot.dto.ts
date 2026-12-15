import type {
  UpdateTelegramBotArgs,
  UpdateTelegramBotReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import type {
  UpdateTelegramBotErrorCode,
  UpdateTelegramBotErrorResponse,
  UpdateTelegramBotRequest,
  UpdateTelegramBotResponse,
  UpdateTelegramBotSuccessResponse,
} from '@kvads/proto/target/telegram/bot.pb';

export class UpdateTelegramBotInputDto implements UpdateTelegramBotArgs {
  id: string;
  organizationId: string;
  /** Empty string keeps the stored name. */
  name: string;
  /** Empty string keeps the stored token. */
  token: string;
}

export class UpdateTelegramBotOutputDto implements NonNullable<UpdateTelegramBotReturns> {
  id: string;
}

export class UpdateTelegramBotRequestDto implements UpdateTelegramBotRequest {
  id: string;
  organizationId: string;
  name: string;
  token: string;
}

export class UpdateTelegramBotErrorResponseDto implements UpdateTelegramBotErrorResponse {
  code: UpdateTelegramBotErrorCode;
  message: string;
}

export class UpdateTelegramBotSuccessResponseDto implements UpdateTelegramBotSuccessResponse {
  id: string;
}

export class UpdateTelegramBotResponseDto implements UpdateTelegramBotResponse {
  success?: UpdateTelegramBotSuccessResponseDto;
  error?: UpdateTelegramBotErrorResponseDto;
}
