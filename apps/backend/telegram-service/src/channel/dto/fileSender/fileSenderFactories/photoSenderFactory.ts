import { Api } from 'telegram';
import { DocumentAttributes } from '../fileAttributes/documentAttributes';
import { PhotoDocumentAttributes } from '../fileAttributes/photoAttributes';
import FileSenderFactory from './fileSenderFactory';
import { GetInputMediaDto } from '../../filesDto/sendMedia.dto';
import { GetFileLocationOutputDto } from '../../filesDto/getFile.dto';
import * as bigInt from 'big-integer';

class PhotoSenderFactory implements FileSenderFactory {
  getInputFileLocation(
    messageMedia: Api.MessageMediaPhoto,
  ): GetFileLocationOutputDto {
    if (!messageMedia.photo || messageMedia.photo.className != 'Photo')
      throw new Error('MESSAGE_DONT_HAS_FILE: ' + messageMedia.className);
    const { id, accessHash, fileReference } = messageMedia.photo;
    for (const size of messageMedia.photo.sizes) {
      if (size.className == 'PhotoSizeProgressive' && size.sizes.length > 0)
        return {
          location: new Api.InputPhotoFileLocation({
            id,
            accessHash,
            fileReference,
            thumbSize: size.type,
          }),
          size: bigInt(Math.max(...size.sizes)),
        };
    }
    // A photo without a progressive size is kept by telegram in the legacy
    // format — it happens to the photos of the edited messages. The biggest
    // regular size is the original file there.
    const legacy = messageMedia.photo.sizes
      .filter(
        (size): size is Api.PhotoSize =>
          size.className == 'PhotoSize' && size.size > 0,
      )
      .sort((left, right) => right.size - left.size)[0];
    if (legacy)
      return {
        location: new Api.InputPhotoFileLocation({
          id,
          accessHash,
          fileReference,
          thumbSize: legacy.type,
        }),
        size: bigInt(legacy.size),
      };
    throw new Error('PHOTO_NOT_HAS_PROGRESSIVE_FORMAT');
  }

  // getInputFileSize(messageMedia: Api.TypeMessageMedia): number {
  //   if (messageMedia.className !== 'MessageMediaPhoto')
  //     throw new Error('WRONG_MEDIA_FORMAT: ' + messageMedia.className);

  //   if (!messageMedia.photo || messageMedia.photo.className != 'Photo')
  //     throw new Error('MESSAGE_DONT_HAS_FILE: ' + messageMedia.className);
  //   for (const size of messageMedia.photo.sizes) {
  //     if (size.className == 'PhotoSizeProgressive') return size.size;
  //   }
  //   throw new Error('HAS_NOT_SIZES');
  // }

  createDocumentAttributes(): DocumentAttributes {
    return new PhotoDocumentAttributes();
  }

  async getInputMedia({
    client,
    provider,
    fileMetadata,
  }: GetInputMediaDto): Promise<Api.TypeInputMedia> {
    const inputFile = await provider.GetInputFile({
      client,
      buffer: fileMetadata.GetFileBuffer(),
      name: fileMetadata.GetFileName(),
    });

    const inputMedia = provider.GetInputMediaUploadedPhoto({
      file: inputFile,
    });
    return inputMedia;
  }

  getInputUploadedMedia(
    messageMedia: Api.TypeMessageMedia,
  ): Api.TypeInputMedia {
    const photo = (messageMedia as Api.MessageMediaPhoto).photo as Api.Photo;
    const inputPhoto = new Api.InputPhoto({
      id: photo.id,
      accessHash: photo.accessHash,
      fileReference: photo.fileReference,
    });
    return new Api.InputMediaPhoto({ id: inputPhoto });
  }
}

export default PhotoSenderFactory;
