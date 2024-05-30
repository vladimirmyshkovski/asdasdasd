import {
  GetTelegramPostByIdErrorResponse,
  GetTelegramPostByIdErrorResponse_ErrorCode,
  GetTelegramPostByIdRequest,
  GetTelegramPostByIdResponse,
  GetTelegramPostByIdSuccessResponse,
} from '../post.pb';
import {
  GetTelegramPostByIdArgs,
  GetTelegramPostByIdReturns,
} from '../../../edgeql/queries';

export class GetTelegramPostByIdInputDto implements GetTelegramPostByIdArgs {
  id: string;
}

export class GetTelegramPostByIdOutputDto
  implements NonNullable<GetTelegramPostByIdReturns>
{
  id: string;
  channel: { id: string };
  url: string;
}

export class GetTelegramPostByIdRequestDto
  implements GetTelegramPostByIdRequest
{
  id: string;
}

export class GetTelegramPostByIdSuccessResponseDto
  implements GetTelegramPostByIdSuccessResponse
{
  channel: string;
  url: string;
}

export class GetTelegramPostByIdErrorResponseDto
  implements GetTelegramPostByIdErrorResponse
{
  code: GetTelegramPostByIdErrorResponse_ErrorCode;
  message: string;
}

export class GetTelegramPostByIdResponseDto
  implements GetTelegramPostByIdResponse
{
  success?: GetTelegramPostByIdSuccessResponseDto;
  error?: GetTelegramPostByIdErrorResponseDto;
}
