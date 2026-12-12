import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GatewayTimeoutException,
  HttpException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { status } from '@grpc/grpc-js';

const FALLBACK_MESSAGE = 'Billing service error';

/**
 * Map a billing-service gRPC failure to an HTTP exception.
 *
 * Only failures the caller can act on are mapped to 4xx; `UNKNOWN`,
 * `INTERNAL`, `UNAVAILABLE` and unrecognised codes become 502 so a
 * downstream crash is never reported as a client error.
 */
export function getBillingServiceError(error: {
  code?: number;
  message?: string;
}): HttpException {
  const message = error?.message || FALLBACK_MESSAGE;
  switch (error?.code) {
    case status.INVALID_ARGUMENT:
      return new BadRequestException(message);
    case status.UNAUTHENTICATED:
      return new UnauthorizedException(message);
    case status.PERMISSION_DENIED:
      return new ForbiddenException(message);
    case status.NOT_FOUND:
      return new NotFoundException(message);
    case status.ALREADY_EXISTS:
    case status.FAILED_PRECONDITION:
      return new ConflictException(message);
    case status.DEADLINE_EXCEEDED:
      return new GatewayTimeoutException(message);
    default:
      return new BadGatewayException(message);
  }
}
