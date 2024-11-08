import { Api } from 'telegram/tl/api';
import { FileMetadata, VideoDementions } from '../../filesDto/sendMedia.dto';
import { DocumentAttributes } from './documentAttributes';

export class VideoDocumentAttributes implements DocumentAttributes {
  async getFileAttributes(
    fileMetadata: FileMetadata,
    params: { supportsStreaming?: boolean; preloadPrefixSize?: number } = {},
  ): Promise<Api.TypeDocumentAttribute[]> {
    const dementions = fileMetadata.getDementions() as VideoDementions;
    return [
      new Api.DocumentAttributeFilename({
        fileName: fileMetadata.GetFileName(),
      }),
      new Api.DocumentAttributeVideo({
        w: dementions.width,
        h: dementions.height,
        duration: dementions.duration,
        supportsStreaming: params.supportsStreaming,
        preloadPrefixSize: params.preloadPrefixSize,
      }),
    ];
  }
}
