import { Api } from 'telegram';
import PhotoSenderFactory from './photoSenderFactory';

/**
 * The photos of the edited messages are kept by telegram in the legacy
 * format — without a progressive size. Such a photo has to be downloadable
 * too, otherwise the synchronization of the edited message fails.
 */
describe('PhotoSenderFactory', () => {
  const factory = new PhotoSenderFactory();

  const photo = (sizes: Api.TypePhotoSize[]) =>
    ({
      className: 'MessageMediaPhoto',
      photo: {
        className: 'Photo',
        id: 10n,
        accessHash: 20n,
        fileReference: Buffer.from('ref'),
        sizes,
      },
    }) as unknown as Api.MessageMediaPhoto;

  it('downloads the biggest progressive size of a photo', () => {
    const location = factory.getInputFileLocation(
      photo([
        {
          className: 'PhotoSizeProgressive',
          type: 'x',
          w: 100,
          h: 100,
          sizes: [100, 200],
        } as Api.PhotoSizeProgressive,
      ]),
    );

    expect(location.location).toBeInstanceOf(Api.InputPhotoFileLocation);
    expect((location.location as Api.InputPhotoFileLocation).thumbSize).toBe(
      'x',
    );
    expect(location.size.toString()).toBe('200');
  });

  it('downloads the biggest regular size of a photo without a progressive one', () => {
    const location = factory.getInputFileLocation(
      photo([
        {
          className: 'PhotoSize',
          type: 'm',
          w: 320,
          h: 320,
          size: 1000,
        } as Api.PhotoSize,
        {
          className: 'PhotoSize',
          type: 'x',
          w: 800,
          h: 800,
          size: 5000,
        } as Api.PhotoSize,
      ]),
    );

    expect(location.location).toBeInstanceOf(Api.InputPhotoFileLocation);
    expect((location.location as Api.InputPhotoFileLocation).thumbSize).toBe(
      'x',
    );
    expect(location.size.toString()).toBe('5000');
  });

  it('fails when the photo has no size at all', () => {
    expect(() =>
      factory.getInputFileLocation(
        photo([
          {
            className: 'PhotoSizeEmpty',
            type: '',
          } as Api.PhotoSizeEmpty,
        ]),
      ),
    ).toThrow('PHOTO_NOT_HAS_PROGRESSIVE_FORMAT');
  });
});
