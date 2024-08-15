import { TelegramChannelServiceErrorCode } from '@kvads/proto/dist/target/telegram/channel.pb';

export class EditMessageInChannelByAppIdRequestDto {
  channelId: string;
  messageId: number;
  newMessage?: string;
  newFileUrl?: string;
}

export class EditMessageInChannelByAppIdErrorResponseDto {
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class EditMessageInChannelByAppIdSuccessResponseDto {
  appId: string;
  channelId: string;
}

export class EditMessageInChannelByAppIdResponseDto {
  error?: EditMessageInChannelByAppIdErrorResponseDto;
  success?: EditMessageInChannelByAppIdSuccessResponseDto;
}
