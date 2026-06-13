import { Api } from 'telegram';
import { FileMetadata, ImageDementions } from '../../filesDto/sendMedia.dto';
import { DocumentAttributes } from './documentAttributes';

export class PhotoDocumentAttributes implements DocumentAttributes {
  async getFileAttributes(
    fileMetadata: FileMetadata,
  ): Promise<Api.TypeDocumentAttribute[]> {
    const sizes = fileMetadata.getDementions() as ImageDementions;
    const attrs: Api.TypeDocumentAttribute[] = [
      new Api.DocumentAttributeFilename({
        fileName: fileMetadata.GetFileName(),
      }),
      new Api.DocumentAttributeImageSize({
        w: sizes.width,
        h: sizes.height,
      }),
    ];
    if (FileMetadata.GetFileExt(fileMetadata.GetMimeType()) == 'gif')
      attrs.push(new Api.DocumentAttributeAnimated());
    return attrs;
  }
}
