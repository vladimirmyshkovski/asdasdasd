import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { getMediaServiceError } from './media-error.helper';

describe('getMediaServiceError', () => {
  it.each([
    ['NoSuchKey', NotFoundException],
    ['NoSuchObject', NotFoundException],
    ['NoSuchBucket', NotFoundException],
    ['NoSuchUpload', NotFoundException],
    ['NotFound', NotFoundException],
  ])('maps %s to 404', (code, exception) => {
    const result = getMediaServiceError({ code, message: 'missing' });
    expect(result).toBeInstanceOf(exception);
    expect(result.message).toBe('missing');
  });

  it.each(['AccessDenied', 'AllAccessDisabled', 'AccountProblem'])(
    'maps %s to 403',
    (code) => {
      const result = getMediaServiceError({ code, message: 'denied' });
      expect(result).toBeInstanceOf(ForbiddenException);
      expect(result.message).toBe('denied');
    },
  );

  it.each([
    'InvalidBucketName',
    'InvalidObjectName',
    'InvalidArgument',
    'InvalidRequest',
    'InvalidRegion',
    'KeyTooLongError',
    'BadRequest',
  ])('maps %s to 400', (code) => {
    const result = getMediaServiceError({ code, message: 'bad input' });
    expect(result).toBeInstanceOf(BadRequestException);
    expect(result.message).toBe('bad input');
  });

  it.each([{ code: 'InternalError', message: 'boom' }, {}, null, 'raw'])(
    'maps unknown error %p to 502',
    (error) => {
      expect(getMediaServiceError(error)).toBeInstanceOf(BadGatewayException);
    },
  );

  it('uses fallback messages when the error has no message', () => {
    expect(getMediaServiceError({ code: 'NoSuchKey' }).message).toBe(
      'Media object not found',
    );
    expect(getMediaServiceError({ code: 'AccessDenied' }).message).toBe(
      'Access denied for media operation',
    );
    expect(getMediaServiceError({ code: 'InvalidArgument' }).message).toBe(
      'Invalid media request',
    );
    expect(getMediaServiceError(undefined).message).toBe('Unrecognized error!');
  });

  it('passes an existing HttpException through unchanged', () => {
    const original = new ForbiddenException('already mapped');
    expect(getMediaServiceError(original)).toBe(original);
  });
});
