import { MinioClientService } from '@kvads/minio-client-module';
import { Inject, Injectable } from '@nestjs/common';
import {
  FileMetadata,
  GetFileOutputDto,
  SaveTgFileToMinioInputDto,
  SaveTgFileToMinioOutputDto,
} from '../dto';
import * as bigInt from 'big-integer';
import FileSenderFactories from '../dto/fileSender/fileSenderFactories/fileSenderFactoriesMap';
import { ChannelTelegramChannelService } from '.';

@Injectable()
export class FileTelegramChannelService {
  @Inject()
  private readonly minio: MinioClientService;
  constructor(private readonly channelService: ChannelTelegramChannelService) {}

  async saveTgFileToMinio(
    request: SaveTgFileToMinioInputDto,
  ): Promise<SaveTgFileToMinioOutputDto> {
    let file: GetFileOutputDto;
    if (request.location) {
      file = await this.channelService.channelClient.getFile({
        client: request.client,
        fileLocation: {
          location: request.location,
          size: bigInt(1024 * 1024),
        },
        media: request.media,
      });
    } else {
      const factory = FileSenderFactories.getFactory(request.media);
      const fileLocation = factory.getInputFileLocation(request.media);
      file = await this.channelService.channelClient.getFile({
        client: request.client,
        fileLocation,
        media: request.media,
      });
    }

    const name = `${request.objectName}.${FileMetadata.GetFileExt(
      file.mimeType,
    )}`;

    const _fileInfo = await this.minio.putObject({
      account: '',
      bucketName: 'bucket',
      objectName: name,
      size: file.buffer.length,
      contentType: file.mimeType,
      buffer: file.buffer,
    });

    const url = await this.minio.presignedPutObject({
      account: '',
      bucketName: 'bucket',
      objectName: name,
    });
    console.log(url);
    return { url: url.substring(0, url.indexOf('?')) };
  }
}
