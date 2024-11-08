import { TelegramChannelServiceErrorCode } from '@kvads/proto/dist/target/telegram/channel.pb';
import { FileMetadata } from '../filesDto/sendMedia.dto';

export class EditMessageInChannelByAppIdRequestDto {
  channelId: string;
  messageId: number;
  newMessage?: string;
  newFileMetadata?: FileMetadata;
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
