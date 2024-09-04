/* eslint-disable prettier/prettier */
import {
  GetTelegramPostByIdErrorResponse,
  TelegramPostServiceErrorCode,
  GetTelegramPostByIdRequest,
  GetTelegramPostByIdResponse,
  GetTelegramPostByIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/post.pb';
import {
  GetTelegramPostByIdArgs,
  GetTelegramPostByIdReturns,
} from '../../../edgeql/queries';

export class GetTelegramPostByIdInputDto implements GetTelegramPostByIdArgs {
  id: string;
}

export class GetTelegramPostByIdOutputDto
  implements NonNullable<GetTelegramPostByIdReturns> {
  raw: unknown;
  id: string;
  channel: { id: string };
  url: string;
  groupedId: string;
}

export class GetTelegramPostByIdRequestDto
  implements GetTelegramPostByIdRequest {
  id: string;
}

export class GetTelegramPostByIdSuccessResponseDto
  implements GetTelegramPostByIdSuccessResponse {
  raw: string;
  channel: string;
  url: string;
  groupedId?: string;
}

export class GetTelegramPostByIdErrorResponseDto
  implements GetTelegramPostByIdErrorResponse {
  code: TelegramPostServiceErrorCode;
  message: string;
}

export class GetTelegramPostByIdResponseDto
  implements GetTelegramPostByIdResponse {
  success?: GetTelegramPostByIdSuccessResponseDto;
  error?: GetTelegramPostByIdErrorResponseDto;
}
