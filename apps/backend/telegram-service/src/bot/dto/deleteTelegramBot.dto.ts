import type {
  DeleteTelegramBotArgs,
  DeleteTelegramBotReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import type {
  DeleteTelegramBotErrorCode,
  DeleteTelegramBotErrorResponse,
  DeleteTelegramBotRequest,
  DeleteTelegramBotResponse,
  DeleteTelegramBotSuccessResponse,
} from '@kvads/proto/target/telegram/bot.pb';

export class DeleteTelegramBotInputDto implements DeleteTelegramBotArgs {
  id: string;
  organizationId: string;
}

export class DeleteTelegramBotOutputDto implements NonNullable<DeleteTelegramBotReturns> {
  id: string;
}

export class DeleteTelegramBotRequestDto implements DeleteTelegramBotRequest {
  id: string;
  organizationId: string;
}

export class DeleteTelegramBotErrorResponseDto implements DeleteTelegramBotErrorResponse {
  code: DeleteTelegramBotErrorCode;
  message: string;
}

export class DeleteTelegramBotSuccessResponseDto implements DeleteTelegramBotSuccessResponse {
  id: string;
}

export class DeleteTelegramBotResponseDto implements DeleteTelegramBotResponse {
  success?: DeleteTelegramBotSuccessResponseDto;
  error?: DeleteTelegramBotErrorResponseDto;
}
