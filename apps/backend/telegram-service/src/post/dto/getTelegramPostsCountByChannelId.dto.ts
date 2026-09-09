/* eslint-disable prettier/prettier */
import {
    GetTelegramPostsCountByChannelIdErrorResponse,
    TelegramPostServiceErrorCode,
    GetTelegramPostsCountByChannelIdRequest,
    GetTelegramPostsCountByChannelIdResponse,
    GetTelegramPostsCountByChannelIdSuccessResponse,
} from '@kvads/proto/target/telegram/post.pb';
import {
    GetTelegramPostCountByChannelIdArgs,
    GetTelegramPostCountByChannelIdReturns,
} from '@apps/backend/telegram-service/edgeql/queries';

export class GetTelegramPostCountByChannelInputDto implements GetTelegramPostCountByChannelIdArgs {
    channelId: string;
    organizationId: string;
}

export class GetTelegramPostCountByChannelIdOutputDto {
    count: NonNullable<GetTelegramPostCountByChannelIdReturns>;
}
export class GetTelegramPostsCountByChannelIdRequestDto
  implements GetTelegramPostsCountByChannelIdRequest
{
  id: string;
  organizationId?: string;
}

export class GetTelegramPostsCountByChannelIdSuccessResponseDto
    implements GetTelegramPostsCountByChannelIdSuccessResponse {
    count: number;
}

export class GetTelegramPostsCountByChannelIdErrorResponseDto
    implements GetTelegramPostsCountByChannelIdErrorResponse {
    code: TelegramPostServiceErrorCode;
    message: string;
}

export class GetTelegramPostsCountByChannelIdResponseDto
    implements GetTelegramPostsCountByChannelIdResponse {
    success?: GetTelegramPostsCountByChannelIdSuccessResponseDto;
    error?: GetTelegramPostsCountByChannelIdErrorResponseDto;
}
