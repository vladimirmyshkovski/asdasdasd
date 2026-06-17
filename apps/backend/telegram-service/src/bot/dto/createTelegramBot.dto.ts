import type {
  CreateTelegramBotArgs,
  CreateTelegramBotReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import type {
  CreateTelegramBotErrorCode,
  CreateTelegramBotRequest,
  CreateTelegramBotResponse,
  CreateTelegramBotErrorResponse,
  CreateTelegramBotSuccessResponse,
} from '@kvads/proto/src/target/telegram/bot.pb';

export class CreateTelegramBotInputDto implements CreateTelegramBotArgs {
  organizationId: string;
  name: string;
  token: string;
}

export class CreateTelegramBotOutputDto implements CreateTelegramBotReturns {
  id: string;
}

export class CreateTelegramBotRequestDto implements CreateTelegramBotRequest {
  organizationId: string;
  name: string;
  password: string;
  token: string;
}

export class CreateTelegramBotErrorResponseDto implements CreateTelegramBotErrorResponse {
  code: CreateTelegramBotErrorCode;
  message: string;
}

export class CreateTelegramBotSuccessResponseDto implements CreateTelegramBotSuccessResponse {
  id: string;
}

export class CreateTelegramBotResponseDto implements CreateTelegramBotResponse {
  error?: CreateTelegramBotErrorResponseDto;
  success?: CreateTelegramBotSuccessResponseDto;
}
