import type {
  GetAdminedPublicChannelsByAppIdErrorResponse_ErrorCode,
  GetAdminedPublicChannelsByAppIdErrorResponse,
  GetAdminedPublicChannelsByAppIdRequest,
  GetAdminedPublicChannelsByAppIdResponse,
  GetAdminedPublicChannelsByAppIdSuccessResponse,
  GetAdminedPublicChannelByAppIdSuccessResponse,
} from '../app.pb';

export class GetAdminedPublicChannelsByAppIdRequestDto
  implements GetAdminedPublicChannelsByAppIdRequest
{
  id: string;
  byLocation?: boolean;
  checkLimit?: boolean;
}

export class GetAdminedPublicChannelsByAppIdInputDto extends GetAdminedPublicChannelsByAppIdRequestDto {}

export class GetAdminedPublicChannelByAppIdSuccessResponseDto
  implements GetAdminedPublicChannelByAppIdSuccessResponse
{
  title: string;
  participantsCount: number;
  creator: boolean;
  date: string;
  username: string;
  channelId: number;
  accessHash: string;
  photo:
    | {
        id: string;
        buffer: string;
      }
    | undefined;
}

export class GetAdminedPublicChannelsByAppIdSuccessResponseDto
  implements GetAdminedPublicChannelsByAppIdSuccessResponse
{
  channels: GetAdminedPublicChannelByAppIdSuccessResponseDto[];
}

export class GetAdminedPublicChannelsByAppIdErrorResponseDto
  implements GetAdminedPublicChannelsByAppIdErrorResponse
{
  message: string;
  code: GetAdminedPublicChannelsByAppIdErrorResponse_ErrorCode;
}

export class GetAdminedPublicChannelsByAppIdResponseDto
  implements GetAdminedPublicChannelsByAppIdResponse
{
  error?: GetAdminedPublicChannelsByAppIdErrorResponseDto;
  success?: GetAdminedPublicChannelsByAppIdSuccessResponseDto;
}

export class GetAdminedPublicChannelsByAppIdOutputDto extends GetAdminedPublicChannelsByAppIdResponseDto {}
