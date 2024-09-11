import { TelegramChannelServiceErrorCode } from '@kvads/proto/dist/target/telegram/channel.pb';
import { FileDto, FileMetadata } from './sendMedia.dto';

export class EditMessageInChannelByAppIdRequestDto {
  channelId: string;
  //message: FileDto;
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
