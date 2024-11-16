import {
  DownloadChannelPhotoByIdErrorResponse,
  DownloadChannelPhotoByIdRequest,
  DownloadChannelPhotoByIdResponse,
  DownloadChannelPhotoByIdSuccessResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';

export class DownloadChannelPhotoByIdRequestDto
  implements DownloadChannelPhotoByIdRequest
{
  channelId: string;
}

export class DownloadChannelPhotoByIdSuccessResponseDto
  implements DownloadChannelPhotoByIdSuccessResponse
{
  downloadedPhotoUrl: string;
}

export class DownloadChannelPhotoByIdErrorResponseDto
  implements DownloadChannelPhotoByIdErrorResponse
{
  message: string;
  code: TelegramChannelServiceErrorCode;
}

export class DownloadChannelPhotoByIdResponseDto
  implements DownloadChannelPhotoByIdResponse
{
  error?: DownloadChannelPhotoByIdErrorResponseDto;
  success?: DownloadChannelPhotoByIdSuccessResponseDto;
}
