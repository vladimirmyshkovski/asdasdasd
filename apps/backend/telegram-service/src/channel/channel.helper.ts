import { Injectable } from '@nestjs/common';
import { FileDto, FileRequestDto, FileMetadata, ImageDementions } from './dto';
import { Api } from 'telegram';
import { RPCError } from 'telegram/errors';
import * as Sharp from 'sharp';

@Injectable()
export class TelegramChannelHelper {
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
        if (fileMetadata.GetFileExt() === 'gif') {
          if (i === 0) {
            hasGif = true;
          } else if (i > 0 && hasGif === false) {
            throw new RPCError(
              'CAN_NOT_GROUP_DIFFERENT_FILES',
              new Api.messages.SendMultiMedia({}),
            );
          }
        } else if (fileMetadata.GetFileExt() !== 'gif' && hasGif === true) {
          throw new RPCError(
            'CAN_NOT_GROUP_DIFFERENT_FILES',
            new Api.messages.SendMultiMedia({}),
          );
        }
        if (fileMetadata.MoreOneMB() && fileMetadata.GetFileExt() !== 'gif') {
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
