import { TelegramClient } from 'telegram/client/TelegramClient';
import {
  SendMessageInChannelByChannelIdRequest,
  SendMessageInChannelByChannelIdResponse,
  SendMessageInChannelByChannelIdErrorResponse,
  SendMessageInChannelByChannelIdSuccessResponse,
  FileRequest,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/target/telegram/channel.pb';

export class SendMessageInChannelByChannelIdInputDto {
  client: TelegramClient;
  message: string;
  channelId: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
}

export class SendMessageInChannelByChannelIdRequestDto implements SendMessageInChannelByChannelIdRequest {
  files: FileRequestDto[];
  channelId: string;
  organizationId: string;
}

export class FileRequestDto implements FileRequest {
  text?: string;
  url?: string;
  id: string;
  prev?: string | undefined;
}

export class SendMessageInChannelByChannelIdErrorResponseDto implements SendMessageInChannelByChannelIdErrorResponse {
  code: TelegramChannelServiceErrorCode;
  message: string;
}

export class SendMessageInChannelByChannelIdSuccessResponseDto implements SendMessageInChannelByChannelIdSuccessResponse {
  postId: string;
}

export class SendMessageInChannelByChannelIdOutputDto {
  url: string;
  groupedId?: string | undefined;
  fileIds: FileResponseDto[];
}

export class FileResponseDto {
  messageContentId: string;
  tgId: string;
}

export class SendMessageInChannelByChannelIdResponseDto implements SendMessageInChannelByChannelIdResponse {
  error?: SendMessageInChannelByChannelIdErrorResponseDto;
  success?: SendMessageInChannelByChannelIdSuccessResponseDto;
}
