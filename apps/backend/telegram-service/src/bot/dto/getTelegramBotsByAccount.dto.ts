import type {
  GetTelegramBotsByAccountArgs,
  GetTelegramBotsByAccountReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import type {
  GetTelegramBotsByAccountRequest,
  GetTelegramBotsByAccountResponse,
  GetTelegramBotsByAccountSuccessResponse,
  GetTelegramBotsByAccountErrorResponse,
  GetTelegramBotsByAccountErrorCode,
  GetTelegramBotsByAccountBot,
} from '@kvads/proto/src/target/telegram/bot.pb';

type GetTelegramBotsByAccountReturnsItem =
  GetTelegramBotsByAccountReturns[number];

export class GetTelegramBotsByAccountIntputDto implements GetTelegramBotsByAccountArgs {
  organizationId: string;
}

export class GetTelegramBotsByAccountOutputDto implements GetTelegramBotsByAccountReturnsItem {
  id: string;
  organizationId: string;
  name: string;
}

export class GetTelegramBotsByAccountBotDto implements GetTelegramBotsByAccountBot {
  id: string;
  organizationId: string;
  name: string;
}

export class GetTelegramBotsByAccountRequestDto implements GetTelegramBotsByAccountRequest {
  organizationId: string;
}

export class GetTelegramBotsByAccountSuccessResponseDto implements GetTelegramBotsByAccountSuccessResponse {
  bots: GetTelegramBotsByAccountBotDto[];
}

export class GetTelegramBotsByAccountErrorResponseDto implements GetTelegramBotsByAccountErrorResponse {
  message: string;
  code: GetTelegramBotsByAccountErrorCode;
}

export class GetTelegramBotsByAccountResponseDto implements GetTelegramBotsByAccountResponse {
  success?: GetTelegramBotsByAccountSuccessResponseDto;
  error?: GetTelegramBotsByAccountErrorResponseDto;
}
