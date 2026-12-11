import { Metadata, status } from '@grpc/grpc-js';
import { Logger } from '@nestjs/common';
import { ArgumentsHost } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { captureException } from '@kvads/sentry-module';
import { GlobalRpcExceptionFilter } from './global-rpc-exception.filter';

jest.mock('@kvads/sentry-module', () => ({
  captureException: jest.fn(),
}));

const capture = captureException as jest.Mock;

function hostWith(requestId?: string): ArgumentsHost {
  const metadata = new Metadata();
  if (requestId) {
    metadata.add('x-request-id', requestId);
  }
  return {
    switchToRpc: () => ({ getContext: () => metadata }),
  } as unknown as ArgumentsHost;
}

function thrown(
  filter: GlobalRpcExceptionFilter,
  host: ArgumentsHost,
  error: unknown,
) {
  let received: unknown;
  filter.catch(error, host).subscribe({
    error: (value: unknown) => {
      received = value;
    },
  });
  return received;
}

describe('GlobalRpcExceptionFilter', () => {
  const filter = new GlobalRpcExceptionFilter();
  let logged: jest.SpyInstance;

  beforeEach(() => {
    capture.mockClear();
    logged = jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    logged.mockRestore();
  });

  it('maps an unexpected error to INTERNAL and reports it with the request id', () => {
    expect(thrown(filter, hostWith('req-1'), new Error('boom'))).toEqual({
      code: status.INTERNAL,
      message: 'boom',
    });

    expect(logged).toHaveBeenCalledWith(
      expect.stringContaining('[req-1] boom'),
      expect.anything(),
    );
    expect(capture).toHaveBeenCalledWith(expect.any(Error), {
      requestId: 'req-1',
      service: 'auth-service',
    });
  });

  it('reports an INTERNAL RpcException but keeps expected statuses quiet', () => {
    thrown(
      filter,
      hostWith(),
      new RpcException({ code: status.INTERNAL, message: 'db down' }),
    );
    expect(capture).toHaveBeenCalledTimes(1);

    capture.mockClear();
    thrown(
      filter,
      hostWith(),
      new RpcException({ code: status.PERMISSION_DENIED, message: 'nope' }),
    );
    expect(capture).not.toHaveBeenCalled();
  });

  it('logs without a request id when the call carries none', () => {
    thrown(filter, hostWith(), new Error('boom'));

    expect(logged).toHaveBeenCalledWith(
      expect.stringContaining('[-] boom'),
      expect.anything(),
    );
    expect(capture).toHaveBeenCalledWith(expect.any(Error), {
      requestId: 'none',
      service: 'auth-service',
    });
  });
});
