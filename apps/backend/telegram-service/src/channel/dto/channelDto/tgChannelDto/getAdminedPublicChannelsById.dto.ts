import type {
  GetAdminedPublicChannelsByIdErrorResponse,
  GetAdminedPublicChannelsByIdRequest,
  GetAdminedPublicChannelsByIdResponse,
  GetAdminedPublicChannelsByIdSuccessResponse,
  GetAdminedPublicChannelByIdSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/target/telegram/channel.pb';

export class GetAdminedPublicChannelsByIdRequestDto implements GetAdminedPublicChannelsByIdRequest {
  id: string;
  organizationId: string;
  byLocation?: boolean;
  checkLimit?: boolean;
}

export class GetAdminedPublicChannelsByIdInputDto extends GetAdminedPublicChannelsByIdRequestDto {}

export class GetAdminedPublicChannelByIdSuccessResponseDto implements GetAdminedPublicChannelByIdSuccessResponse {
  title: string;
  participantsCount?: number;
  creator: boolean;
  date: string;
  username: string;
  channelId: string;
  accessHash: string;
  photo: string;
}

export class GetAdminedPublicChannelsByIdSuccessResponseDto implements GetAdminedPublicChannelsByIdSuccessResponse {
  channels: GetAdminedPublicChannelByIdSuccessResponseDto[];
}

export class GetAdminedPublicChannelsByIdErrorResponseDto implements GetAdminedPublicChannelsByIdErrorResponse {
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class GetAdminedPublicChannelsByIdResponseDto implements GetAdminedPublicChannelsByIdResponse {
  error?: GetAdminedPublicChannelsByIdErrorResponseDto;
  success?: GetAdminedPublicChannelsByIdSuccessResponseDto;
}

export class GetAdminedPublicChannelsByIdOutputDto extends GetAdminedPublicChannelsByIdResponseDto {}
