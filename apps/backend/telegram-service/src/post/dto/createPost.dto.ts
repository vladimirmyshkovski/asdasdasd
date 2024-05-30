import { IsUUID, IsUrl } from 'class-validator';
import {
  CreateTelegramPostArgs,
  CreateTelegramPostReturns,
} from '../../../edgeql/queries';
import {
  CreateTelegramPostErrorResponse,
  CreateTelegramPostRequest,
  CreateTelegramPostResponse,
  CreateTelegramPostSuccessResponse,
} from '../post.pb';

export class CreateTelegramPostRequestDto implements CreateTelegramPostRequest {
  channel: string;
  url: string;
}

export class CreateTelegramPostSuccessResponseDto
  implements CreateTelegramPostSuccessResponse
{
  id: string;
}

export class CreateTelegramPostResponseDto
  implements CreateTelegramPostResponse
{
  success?: CreateTelegramPostSuccessResponseDto;
  error?: CreateTelegramPostErrorResponse;
}

export class CreateTelegramPostInputDto implements CreateTelegramPostArgs {
  @IsUUID()
  channel: string;

  @IsUrl()
  url: string;
}

export class CreateTelegramPostOutputDto implements CreateTelegramPostReturns {
  @IsUUID()
  id: string;
}
