import {
  EditChannelPhotoByIdErrorResponse,
  EditChannelPhotoByIdRequest,
  EditChannelPhotoByIdResponse,
  EditChannelPhotoByIdSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/target/telegram/channel.pb';

export class EditChannelPhotoByIdRequestDto implements EditChannelPhotoByIdRequest {
  newPhotoUrl: string;
  channelId: string;
  organizationId?: string;
}

export class EditChannelPhotoByIdSuccessResponseDto implements EditChannelPhotoByIdSuccessResponse {
  succeed: boolean;
}

export class EditChannelPhotoByIdErrorResponseDto implements EditChannelPhotoByIdErrorResponse {
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class EditChannelPhotoByIdResponseDto implements EditChannelPhotoByIdResponse {
  error?: EditChannelPhotoByIdErrorResponseDto;
  success?: EditChannelPhotoByIdSuccessResponseDto;
}
