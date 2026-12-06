import { ArgumentsHost } from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { GlobalRpcExceptionFilter } from './global-rpc-exception.filter';

const host = {} as ArgumentsHost;

describe('GlobalRpcExceptionFilter', () => {
  const filter = new GlobalRpcExceptionFilter();

  it('maps a raw Error to gRPC INTERNAL with its message', async () => {
    const result = filter.catch(new Error('boom'), host);

    await expect(firstValueFrom(result)).rejects.toMatchObject({
      code: status.INTERNAL,
      message: 'boom',
    });
  });

  it('passes a structured RpcException code/message through', async () => {
    const result = filter.catch(
      new RpcException({ code: status.NOT_FOUND, message: 'missing' }),
      host,
    );

    await expect(firstValueFrom(result)).rejects.toMatchObject({
      code: status.NOT_FOUND,
      message: 'missing',
    });
  });

  it('maps a string RpcException to INTERNAL', async () => {
    const result = filter.catch(new RpcException('nope'), host);

    await expect(firstValueFrom(result)).rejects.toMatchObject({
      code: status.INTERNAL,
      message: 'nope',
    });
  });

  it('maps unknown throws to INTERNAL', async () => {
    const result = filter.catch('unknown', host);

    await expect(firstValueFrom(result)).rejects.toMatchObject({
      code: status.INTERNAL,
      message: 'Internal error',
    });
  });
});
