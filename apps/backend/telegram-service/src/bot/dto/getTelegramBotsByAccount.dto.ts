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
} from '@kvads/proto/dist/target/telegram/bot.pb';

type GetTelegramBotsByAccountReturnsItem =
  GetTelegramBotsByAccountReturns[number];

export class GetTelegramBotsByAccountIntputDto
  implements GetTelegramBotsByAccountArgs
{
  account: string;
}

export class GetTelegramBotsByAccountOutputDto
  implements GetTelegramBotsByAccountReturnsItem
{
  id: string;
  account: string;
  name: string;
}

export class GetTelegramBotsByAccountBotDto
  implements GetTelegramBotsByAccountBot
{
  id: string;
  account: string;
  name: string;
}

export class GetTelegramBotsByAccountRequestDto
  implements GetTelegramBotsByAccountRequest
{
  account: string;
}

export class GetTelegramBotsByAccountSuccessResponseDto
  implements GetTelegramBotsByAccountSuccessResponse
{
  bots: GetTelegramBotsByAccountBotDto[];
}

export class GetTelegramBotsByAccountErrorResponseDto
  implements GetTelegramBotsByAccountErrorResponse
{
  message: string;
  code: GetTelegramBotsByAccountErrorCode;
}

export class GetTelegramBotsByAccountResponseDto
  implements GetTelegramBotsByAccountResponse
{
  success?: GetTelegramBotsByAccountSuccessResponseDto;
  error?: GetTelegramBotsByAccountErrorResponseDto;
}
