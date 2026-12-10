import { ArgumentsHost, Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import { firstValueFrom } from 'rxjs';
import { captureException } from '@kvads/sentry-module';
import { runWithCorrelationId } from '../correlation';
import { GlobalRpcExceptionFilter } from './global-rpc-exception.filter';

jest.mock('@kvads/sentry-module', () => ({
  captureException: jest.fn(),
  initSentry: jest.fn(),
}));

const host = {} as ArgumentsHost;

async function outcome(filter: GlobalRpcExceptionFilter, error: unknown) {
  return firstValueFrom(filter.catch(error, host)).catch(
    (rejection: unknown) => rejection,
  );
}

describe('GlobalRpcExceptionFilter', () => {
  afterEach(() => jest.restoreAllMocks());

  it('maps an unexpected Error to INTERNAL with a generic message', async () => {
    const filter = new GlobalRpcExceptionFilter();
    const log = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    const result = await outcome(
      filter,
      new Error('EdgeQL: syntax error near "select"'),
    );

    expect(result).toEqual({
      code: status.INTERNAL,
      message: 'Internal error',
    });
    expect(log).toHaveBeenCalled();
  });

  it('captures unexpected errors with the correlation id', async () => {
    process.env.SENTRY_DSN = 'https://key@sentry.example/1';
    const filter = new GlobalRpcExceptionFilter();
    const log = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    await runWithCorrelationId('req-9', () =>
      outcome(filter, new Error('db down')),
    );

    expect(captureException).toHaveBeenCalledWith(expect.any(Error), {
      correlationId: 'req-9',
    });
    expect(log).toHaveBeenCalledWith('[req-9] db down', expect.anything());
    delete process.env.SENTRY_DSN;
  });

  it('passes a deliberate RpcException code through', async () => {
    const filter = new GlobalRpcExceptionFilter();

    const result = await outcome(
      filter,
      new RpcException({
        code: status.PERMISSION_DENIED,
        message: 'organization context is required',
      }),
    );

    expect(result).toEqual({
      code: status.PERMISSION_DENIED,
      message: 'organization context is required',
    });
  });
});
