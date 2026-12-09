import { ArgumentsHost, Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import { firstValueFrom } from 'rxjs';
import { GlobalRpcExceptionFilter } from './global-rpc-exception.filter';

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
