/* eslint-disable prettier/prettier */
import { IsUUID, IsUrl, IsJSON, IsString, IsNumberString } from 'class-validator';
import {
  CreateTelegramPostArgs,
  CreateTelegramPostReturns,
} from '@apps/backend/telegram-service/edgeql/queries';
import {
  CreateTelegramPostErrorResponse,
  CreateTelegramPostRequest,
  CreateTelegramPostResponse,
  CreateTelegramPostSuccessResponse,
} from '@kvads/proto/dist/target/telegram/post.pb';

export class CreateTelegramPostRequestDto implements CreateTelegramPostRequest {
  raw: string;
  channel: string;
  url: string;
  groupedId?: string;
}

export class CreateTelegramPostSuccessResponseDto
  implements CreateTelegramPostSuccessResponse {
  id: string;
}

export class CreateTelegramPostResponseDto
  implements CreateTelegramPostResponse {
  success?: CreateTelegramPostSuccessResponseDto;
  error?: CreateTelegramPostErrorResponse;
}

export class CreateTelegramPostInputDto implements CreateTelegramPostArgs {
  @IsUUID()
  channel: string;

  @IsUrl()
  url: string;

  @IsJSON()
  raw: string;

  @IsNumberString()
  groupedId?: string;
}

export class CreateTelegramPostOutputDto implements CreateTelegramPostReturns {
  @IsUUID()
  id: string;
}
