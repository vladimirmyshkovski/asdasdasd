import {
  UpdateTelegramPostByIdErrorResponse,
  TelegramPostServiceErrorCode,
  UpdateTelegramPostByIdRequest,
  UpdateTelegramPostByIdResponse,
  UpdateTelegramPostByIdSuccessResponse,
} from '@kvads/proto/target/telegram/post.pb';
import {
  UpdateTelegramPostByIdArgs,
  UpdateTelegramPostByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import { TelegramMessageByPostOutputDto } from './getTelegramPostById.dto';

export class UpdateTelegramPostByIdInputDto implements UpdateTelegramPostByIdArgs {
  raw: unknown;
  id: string;
  url: string;
  channel: string;
  groupedId?: string;
  organizationId: string;
}

export class UpdateTelegramPostByIdOutputDto implements NonNullable<UpdateTelegramPostByIdReturns> {
  id: string;
  channel: { id: string };
  url: string;
}

export class UpdateTelegramPostByIdRequestDto implements UpdateTelegramPostByIdRequest {
  raw: string;
  messages: TelegramMessageByPostOutputDto[];
  id: string;
  url: string;
  channel: string;
  groupedId?: string;
  organizationId?: string;
}

export class UpdateTelegramPostByIdSuccessResponseDto implements UpdateTelegramPostByIdSuccessResponse {
  id: string;
}

export class UpdateTelegramPostByIdErrorResponseDto implements UpdateTelegramPostByIdErrorResponse {
  code: TelegramPostServiceErrorCode;
  message: string;
}

export class UpdateTelegramPostByIdResponseDto implements UpdateTelegramPostByIdResponse {
  success?: UpdateTelegramPostByIdSuccessResponseDto;
  error?: UpdateTelegramPostByIdErrorResponseDto;
}
