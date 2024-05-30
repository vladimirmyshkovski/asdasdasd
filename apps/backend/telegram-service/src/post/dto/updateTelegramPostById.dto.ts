import {
  UpdateTelegramPostByIdErrorResponse,
  UpdateTelegramPostByIdErrorResponse_ErrorCode,
  UpdateTelegramPostByIdRequest,
  UpdateTelegramPostByIdResponse,
  UpdateTelegramPostByIdSuccessResponse,
} from '../post.pb';
import {
  UpdateTelegramPostByIdArgs,
  UpdateTelegramPostByIdReturns,
} from '../../../edgeql/queries';

export class UpdateTelegramPostByIdInputDto
  implements UpdateTelegramPostByIdArgs
{
  id: string;
  url: string;
  channel: string;
}

export class UpdateTelegramPostByIdOutputDto
  implements NonNullable<UpdateTelegramPostByIdReturns>
{
  id: string;
  channel: { id: string };
  url: string;
}

export class UpdateTelegramPostByIdRequestDto
  implements UpdateTelegramPostByIdRequest
{
  id: string;
  url: string;
  channel: string;
}

export class UpdateTelegramPostByIdSuccessResponseDto
  implements UpdateTelegramPostByIdSuccessResponse
{
  id: string;
  channel: string;
  url: string;
}

export class UpdateTelegramPostByIdErrorResponseDto
  implements UpdateTelegramPostByIdErrorResponse
{
  code: UpdateTelegramPostByIdErrorResponse_ErrorCode;
  message: string;
}

export class UpdateTelegramPostByIdResponseDto
  implements UpdateTelegramPostByIdResponse
{
  success?: UpdateTelegramPostByIdSuccessResponseDto;
  error?: UpdateTelegramPostByIdErrorResponseDto;
}
