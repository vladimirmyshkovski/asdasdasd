/* eslint-disable prettier/prettier */
import {
  GetTelegramPostByIdErrorResponse,
  TelegramPostServiceErrorCode,
  GetTelegramPostByIdRequest,
  GetTelegramPostByIdResponse,
  GetTelegramPostByIdSuccessResponse,
} from '@kvads/proto/target/telegram/post.pb';
import {
  GetTelegramMessagesByPostIdReturns,
  GetTelegramPostByIdArgs,
  GetTelegramPostByIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import { ArrayElement } from '../../common/utils';

export class GetTelegramPostByIdInputDto implements GetTelegramPostByIdArgs {
  id: string;
  organizationId?: string;
}

export class TelegramMessageByPostOutputDto
  implements ArrayElement<GetTelegramMessagesByPostIdReturns>
{
  id: string;
  messageContentId: string;
  tgId: string;
}

export class GetTelegramPostByIdOutputDto
  implements NonNullable<GetTelegramPostByIdReturns>
{
  raw: unknown;
  id: string;
  organizationId: string;
  channel: {
    id: string;
  };
  channelId: string;
  messages: {
    id: string;
    messageContentId: string;
    tgId: string;
  }[];
  url: string;
  groupedId: string;
}

export class GetTelegramPostByIdRequestDto
  implements GetTelegramPostByIdRequest
{
  id: string;
  organizationId: string;
}

export class GetTelegramPostByIdSuccessResponseDto
  implements GetTelegramPostByIdSuccessResponse
{
  raw: string;
  messages: TelegramMessageByPostOutputDto[];
  channel: string;
  organizationId: string;
  url: string;
  groupedId?: string;
}

export class GetTelegramPostByIdErrorResponseDto
  implements GetTelegramPostByIdErrorResponse
{
  code: TelegramPostServiceErrorCode;
  message: string;
}

export class GetTelegramPostByIdResponseDto
  implements GetTelegramPostByIdResponse
{
  success?: GetTelegramPostByIdSuccessResponseDto;
  error?: GetTelegramPostByIdErrorResponseDto;
}
