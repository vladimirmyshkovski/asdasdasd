import type {
  GetAdminedPublicChannelsByIdErrorResponse_ErrorCode,
  GetAdminedPublicChannelsByIdErrorResponse,
  GetAdminedPublicChannelsByIdRequest,
  GetAdminedPublicChannelsByIdResponse,
  GetAdminedPublicChannelsByIdSuccessResponse,
  GetAdminedPublicChannelByIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';

export class GetAdminedPublicChannelsByIdRequestDto
  implements GetAdminedPublicChannelsByIdRequest
{
  id: string;
  byLocation?: boolean;
  checkLimit?: boolean;
}

export class GetAdminedPublicChannelsByIdInputDto extends GetAdminedPublicChannelsByIdRequestDto {}

export class GetAdminedPublicChannelByIdSuccessResponseDto
  implements GetAdminedPublicChannelByIdSuccessResponse
{
  title: string;
  participantsCount: number;
  creator: boolean;
  date: string;
  username: string;
  channelId: string;
  accessHash: string;
  photo:
    | {
        id: string;
        buffer: string;
      }
    | undefined;
}

export class GetAdminedPublicChannelsByIdSuccessResponseDto
  implements GetAdminedPublicChannelsByIdSuccessResponse
{
  channels: GetAdminedPublicChannelByIdSuccessResponseDto[];
}

export class GetAdminedPublicChannelsByIdErrorResponseDto
  implements GetAdminedPublicChannelsByIdErrorResponse
{
  message: string;
  code: GetAdminedPublicChannelsByIdErrorResponse_ErrorCode;
}

export class GetAdminedPublicChannelsByIdResponseDto
  implements GetAdminedPublicChannelsByIdResponse
{
  error?: GetAdminedPublicChannelsByIdErrorResponseDto;
  success?: GetAdminedPublicChannelsByIdSuccessResponseDto;
}

export class GetAdminedPublicChannelsByIdOutputDto extends GetAdminedPublicChannelsByIdResponseDto {}
