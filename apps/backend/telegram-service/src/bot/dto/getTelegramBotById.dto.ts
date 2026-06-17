import type {
  GetTelegramBotByIdArgs,
  GetTelegramBotByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import type {
  GetTelegramBotByIdErrorCode,
  GetTelegramBotByIdErrorResponse,
  GetTelegramBotByIdRequest,
  GetTelegramBotByIdResponse,
  GetTelegramBotByIdSuccessResponse,
} from '@kvads/proto/src/target/telegram/bot.pb';

export class GetTelegramBotByIdInputDto implements GetTelegramBotByIdArgs {
  id: string;
}

export class GetTelegramBotByIdOutputDto implements NonNullable<GetTelegramBotByIdReturns> {
  organizationId: string;
  name: string;
  token: string;
}

export class GetTelegramBotByIdRequestDto implements GetTelegramBotByIdRequest {
  id: string;
}

export class GetTelegramBotByIdSuccessResponseDto implements GetTelegramBotByIdSuccessResponse {
  id: string;
  organizationId: string;
  name: string;
  token: string;
}

export class GetTelegramBotByIdErrorResponseDto implements GetTelegramBotByIdErrorResponse {
  code: GetTelegramBotByIdErrorCode;
  message: string;
}

export class GetTelegramBotByIdResponseDto implements GetTelegramBotByIdResponse {
  success?: GetTelegramBotByIdSuccessResponseDto;
  error?: GetTelegramBotByIdErrorResponseDto;
}
