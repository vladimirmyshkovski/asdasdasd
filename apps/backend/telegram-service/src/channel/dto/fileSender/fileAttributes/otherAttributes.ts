import { Api } from 'telegram/tl/api';
import { FileMetadata } from '../../filesDto/sendMedia.dto';
import { DocumentAttributes } from './documentAttributes';

export class OtherDocumentAttributes implements DocumentAttributes {
  async getFileAttributes(
    fileMetadata: FileMetadata,
  ): Promise<Api.TypeDocumentAttribute[]> {
    return [
      new Api.DocumentAttributeFilename({
        fileName: fileMetadata.GetFileName(),
      }),
    ];
  }
}
