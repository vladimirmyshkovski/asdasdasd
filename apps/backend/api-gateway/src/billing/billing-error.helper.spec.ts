import { status } from '@grpc/grpc-js';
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
import { getBillingServiceError } from './billing-error.helper';

const CASES: Array<
  [string, number | undefined, new (message?: string) => HttpException]
> = [
  ['INVALID_ARGUMENT', status.INVALID_ARGUMENT, BadRequestException],
  ['UNAUTHENTICATED', status.UNAUTHENTICATED, UnauthorizedException],
  ['PERMISSION_DENIED', status.PERMISSION_DENIED, ForbiddenException],
  ['NOT_FOUND', status.NOT_FOUND, NotFoundException],
  ['ALREADY_EXISTS', status.ALREADY_EXISTS, ConflictException],
  ['FAILED_PRECONDITION', status.FAILED_PRECONDITION, ConflictException],
  ['DEADLINE_EXCEEDED', status.DEADLINE_EXCEEDED, GatewayTimeoutException],
  ['UNKNOWN', status.UNKNOWN, BadGatewayException],
  ['INTERNAL', status.INTERNAL, BadGatewayException],
  ['UNAVAILABLE', status.UNAVAILABLE, BadGatewayException],
  ['unrecognised code', 999, BadGatewayException],
  ['no code', undefined, BadGatewayException],
];

describe('getBillingServiceError', () => {
  it.each(CASES)('maps %s to %p', (_name, code, exception) => {
    expect(getBillingServiceError({ code, message: 'boom' })).toBeInstanceOf(
      exception,
    );
  });

  it('preserves the service message', () => {
    const error = getBillingServiceError({
      code: status.NOT_FOUND,
      message: 'Plan not found',
    });

    expect(error.message).toBe('Plan not found');
  });

  it('falls back when the service sent no message', () => {
    const error = getBillingServiceError({ code: status.UNKNOWN });

    expect(error.message).toBe('Billing service error');
  });
});
