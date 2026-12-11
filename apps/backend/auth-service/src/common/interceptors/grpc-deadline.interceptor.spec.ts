import { CallHandler, ExecutionContext } from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { lastValueFrom, map, of, timer } from 'rxjs';
import { GrpcDeadlineInterceptor } from './grpc-deadline.interceptor';

function contextWith(call: unknown): ExecutionContext {
  return {
    getArgs: () => [{}, {}, call],
  } as unknown as ExecutionContext;
}

function handlerAfter(value: string, delayMs = 0): CallHandler {
  return {
    handle: () =>
      delayMs > 0 ? timer(delayMs).pipe(map(() => value)) : of(value),
  };
}

describe('GrpcDeadlineInterceptor', () => {
  const interceptor = new GrpcDeadlineInterceptor();

  it('passes through when the call has no finite deadline', async () => {
    const result = interceptor.intercept(
      contextWith({ getDeadline: () => Infinity }),
      handlerAfter('ok'),
    );

    await expect(lastValueFrom(result)).resolves.toBe('ok');
  });

  it('passes through when the gRPC call object is missing', async () => {
    const result = interceptor.intercept(
      contextWith(undefined),
      handlerAfter('ok'),
    );

    await expect(lastValueFrom(result)).resolves.toBe('ok');
  });

  it('rejects an already-expired deadline before running the handler', async () => {
    const handle = jest.fn(() => of('never'));

    const result = interceptor.intercept(
      contextWith({ getDeadline: () => Date.now() - 1 }),
      { handle } as unknown as CallHandler,
    );

    await expect(lastValueFrom(result)).rejects.toMatchObject({
      message: 'Deadline exceeded',
      error: { code: status.DEADLINE_EXCEEDED },
    });
    expect(handle).not.toHaveBeenCalled();
  });

  it('answers DEADLINE_EXCEEDED when the handler outlives the deadline', async () => {
    const result = interceptor.intercept(
      contextWith({ getDeadline: () => Date.now() + 10 }),
      handlerAfter('late', 200),
    );

    await expect(lastValueFrom(result)).rejects.toMatchObject({
      message: 'Deadline exceeded',
      error: { code: status.DEADLINE_EXCEEDED },
    });
  });
});
