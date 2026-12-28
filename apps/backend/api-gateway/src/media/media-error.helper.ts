import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import { UNRECOGNIZED_ERROR_MESSAGE } from '@common/errors/constants';

export interface MediaServiceError {
  code?: string;
  message?: string;
}

type MediaErrorKind = 'notFound' | 'permission' | 'invalid' | 'unknown';

const ERROR_KINDS: Record<string, MediaErrorKind> = {
  NoSuchKey: 'notFound',
  NoSuchObject: 'notFound',
  NoSuchBucket: 'notFound',
  NoSuchUpload: 'notFound',
  NotFound: 'notFound',
  AccessDenied: 'permission',
  AllAccessDisabled: 'permission',
  AccountProblem: 'permission',
  InvalidBucketName: 'invalid',
  InvalidObjectName: 'invalid',
  InvalidArgument: 'invalid',
  InvalidRequest: 'invalid',
  InvalidRegion: 'invalid',
  KeyTooLongError: 'invalid',
  BadRequest: 'invalid',
};

/**
 * Map a MinIO/S3 error to an HTTP exception.
 *
 * 404 for missing objects/buckets, 403 for access denials, 400 for invalid
 * names/arguments, 502 for anything unknown so an upstream outage is never
 * reported as a client error. The original message is preserved.
 */
export function getMediaServiceError(error: unknown): HttpException {
  if (error instanceof HttpException) {
    return error;
  }
  const { code, message } = (error ?? {}) as MediaServiceError;
  const kind = (typeof code === 'string' && ERROR_KINDS[code]) || 'unknown';
  const text =
    typeof message === 'string' && message.trim() ? message : undefined;
  switch (kind) {
    case 'notFound':
      return new NotFoundException(text || 'Media object not found');
    case 'permission':
      return new ForbiddenException(
        text || 'Access denied for media operation',
      );
    case 'invalid':
      return new BadRequestException(text || 'Invalid media request');
    default:
      return new BadGatewayException(text || UNRECOGNIZED_ERROR_MESSAGE);
  }
}
