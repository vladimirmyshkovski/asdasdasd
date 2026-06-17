import { GetTelegramChannelsCountByAccountArgs } from '@apps/backend/telegram-service/edgeql/queries';
import {
  GetTelegramChannelsCountByAccountErrorResponse,
  GetTelegramChannelsCountByAccountRequest,
  GetTelegramChannelsCountByAccountResponse,
  GetTelegramChannelsCountByAccountSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/src/target/telegram/channel.pb';
import { IsNumber, IsUUID } from 'class-validator';

export class GetTelegramChannelsCountByAccountRequestDto implements GetTelegramChannelsCountByAccountRequest {
  @IsUUID()
  organizationId: string;
}

export class GetTelegramChannelsCountByAccountInputDto implements GetTelegramChannelsCountByAccountArgs {
  @IsUUID()
  organizationId: string;
}

export class GetTelegramChannelsCountByAccountOutputDto {
  @IsNumber()
  count: number;
}

export class GetTelegramChannelsCountByAccountSuccessResponseDto implements GetTelegramChannelsCountByAccountSuccessResponse {
  count: number;
}

export class GetTelegramChannelsCountByAccountErrorResponseDto implements GetTelegramChannelsCountByAccountErrorResponse {
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class GetTelegramChannelsCountByAccountResponseDto implements GetTelegramChannelsCountByAccountResponse {
  success?: GetTelegramChannelsCountByAccountSuccessResponseDto | undefined;
  error?: GetTelegramChannelsCountByAccountErrorResponseDto | undefined;
}
