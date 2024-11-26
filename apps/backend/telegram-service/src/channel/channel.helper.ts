import {
  GetEmojisListResponse,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { Injectable } from '@nestjs/common';
import * as Sharp from 'sharp';
import { Api } from 'telegram';
import { RPCError } from 'telegram/errors';

import {
  ChannelDto,
  ChannelError,
  ChannelErrors,
  CreateTelegramChannelsOutputDto,
  Emoji,
  FileDto,
  FileMetadata,
  FileRequestDto,
  ImageDementions,
  TelegramChannelResponseDto,
  TelegramClientResponseDto,
} from './dto';

@Injectable()
export class TelegramChannelHelper {
  providerErrorsHandler({ error }: { error: any }): ChannelError {
    if (error instanceof RPCError) {
      return {
        code: ChannelErrors.getErrorValue(error.errorMessage),
        message: error.errorMessage,
      };
    } else {
      const msg: string = error.message;
      if (msg.includes('No such file or directory'))
        return {
          code: ChannelErrors.getErrorValue('WRONG_FILE_URL'),
          message: error.message,
        };
      else if (msg.includes('Empty File'))
        return {
          code: ChannelErrors.getErrorValue('CAN_NOT_SEND_EMPTY_FILE'),
          message: error.message,
        };
      else if (msg.includes('Emoji not supported'))
        return {
          code: ChannelErrors.getErrorValue('EMOJI_NOT_SUPPOTED'),
          message: error.message,
        };
      return {
        code: ChannelErrors.handleError(msg),
        message: error.message,
      };
    }
  }

  public static getTelegramClientHandlingError({
    error,
  }: TelegramClientResponseDto): ChannelError {
    if (error) return error;
    else
      return {
        code: ChannelErrors.getErrorValue('UNRECOGNIZED'),
        message: 'UNRECOGNIZED',
      };
  }

  getEmojisList(): GetEmojisListResponse {
    const emojis: string[] = [];
    const emojisInput = Emoji.emojisToArray();
    for (const emojiPair of emojisInput) {
      emojis.push(emojiPair.left);
    }
    return { emojis };
  }

  paresChannelOutputDto(
    channelsInput: ChannelDto[],
    channelsOutput: CreateTelegramChannelsOutputDto[],
  ): TelegramChannelResponseDto[] {
    const result: TelegramChannelResponseDto[] = [];
    for (let i = 0; i < channelsOutput.length; i++) {
      result.push({
        username: channelsInput[i].username,
        id: channelsOutput[i].id,
      });
    }
    return result;
  }

  async groupMessages(inputFiles: FileRequestDto[]): Promise<FileDto[]> {
    const outputFiles: FileDto[] = [];
    let type = '';
    let hasGif = false;
    let caption = '';
    for (let i = 0; i < inputFiles.length; i++) {
      const url = inputFiles[i].url;
      if (!url) {
        if (inputFiles.length > 1)
          throw new RPCError(
            'CAN_NOT_GROUP_DIFFERENT_FILES',
            new Api.messages.SendMultiMedia({}),
          );
        else {
          return [];
        }
      }

      let fileMetadata = await FileMetadata.fromUrl(url);
      if (type === '') type = fileMetadata.GetFileType();
      if (fileMetadata.GetFileType() === 'text') type = 'application';
      if (
        fileMetadata.GetFileType() === 'video' ||
        fileMetadata.GetFileType() === 'image'
      )
        type = 'graphics';
      else if (fileMetadata.GetFileType() !== type)
        throw new RPCError(
          'CAN_NOT_GROUP_DIFFERENT_FILES',
          new Api.messages.SendMultiMedia({}),
        );
      if (fileMetadata.GetFileType() === 'image') {
        if (FileMetadata.GetFileExt(fileMetadata.GetMimeType()) === 'gif') {
          if (i === 0) {
            hasGif = true;
          } else if (i > 0 && hasGif === false) {
            throw new RPCError(
              'CAN_NOT_GROUP_DIFFERENT_FILES',
              new Api.messages.SendMultiMedia({}),
            );
          }
        } else if (
          FileMetadata.GetFileExt(fileMetadata.GetMimeType()) !== 'gif' &&
          hasGif === true
        ) {
          throw new RPCError(
            'CAN_NOT_GROUP_DIFFERENT_FILES',
            new Api.messages.SendMultiMedia({}),
          );
        }
        if (
          fileMetadata.MoreOneMB() &&
          FileMetadata.GetFileExt(fileMetadata.GetMimeType()) !== 'gif'
        ) {
          const d = fileMetadata.getDementions() as ImageDementions;
          const width = Math.round(d.width / 2.5);
          const height = Math.round(d.height / 2.5);
          const buffer = await Sharp(fileMetadata.GetFileBuffer())
            .resize({
              width: width,
              height: height,
            })
            .jpeg({ mozjpeg: true })
            .toBuffer();
          fileMetadata = FileMetadata.fromBuffer(
            buffer,
            fileMetadata.GetUrl(),
            width,
            height,
          );
        }
      }
      const text = inputFiles[i].text;
      caption = text === undefined ? '' : text;
      outputFiles.push({
        fileMetadata,
        text: caption,
        id: inputFiles[i].id,
      });
    }
    return outputFiles;
  }
}

export const telegramChannelServiceErrorHandler = (error?: {
  code?: TelegramChannelServiceErrorCode;
  message?: string;
}): { error: { message: string; code: TelegramChannelServiceErrorCode } } => {
  let code = error?.code;
  let message = error?.message || 'Unrecognized';
  if (code === TelegramChannelServiceErrorCode.UNRECOGNIZED) {
  } else if (
    code === TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_ALREADY_EXISTS
  ) {
    message = 'Telegram channel already exist';
  } else if (
    code === TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXIST
  ) {
    message = 'Telegram channel does not exist';
  } else if (
    code === TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXISTS
  ) {
    message = 'Telegram channel does not exists';
  }
  if (!code) code = TelegramChannelServiceErrorCode.UNRECOGNIZED;
  return { error: { code, message } };
};
