import { Api } from 'telegram/tl/api';
import { AudioDementions, FileMetadata } from '../../filesDto/sendMedia.dto';
import { DocumentAttributes } from './documentAttributes';

export class AudioDocumentAttributes implements DocumentAttributes {
  async getFileAttributes(
    fileMetadata: FileMetadata,
    params: { isVoice?: boolean } = {},
  ): Promise<Api.TypeDocumentAttribute[]> {
    const dementions = fileMetadata.getDementions() as AudioDementions;
    return [
      new Api.DocumentAttributeFilename({
        fileName: fileMetadata.GetFileName(),
      }),
      new Api.DocumentAttributeAudio({
        duration: dementions.duration,
        title: fileMetadata.GetFileName(),
        voice: params.isVoice,
      }),
    ];
  }
}
