import { CallHandler, ExecutionContext } from '@nestjs/common';
import { Counter, Histogram } from 'prom-client';
import { lastValueFrom, of, throwError } from 'rxjs';
import { MediaMetricsInterceptor } from './media-metrics.interceptor';

function gqlContext(fieldName: string): ExecutionContext {
  return {
    getType: () => 'graphql',
    getArgs: () => [undefined, {}, {}, { fieldName }],
    getClass: () => class {},
    getHandler: () => () => undefined,
  } as unknown as ExecutionContext;
}

describe('MediaMetricsInterceptor', () => {
  const inc = jest.fn();
  const observe = jest.fn();
  const counter = { inc } as unknown as Counter<string>;
  const histogram = { observe } as unknown as Histogram<string>;
  let interceptor: MediaMetricsInterceptor;

  beforeEach(() => {
    jest.clearAllMocks();
    interceptor = new MediaMetricsInterceptor(counter, histogram);
  });

  function handler(value: unknown): CallHandler {
    return { handle: () => value as never };
  }

  it.each([
    ['presignedGetObject', 'read'],
    ['presignedPutObject', 'create'],
  ])('records success for %s as media/%s', async (fieldName, action) => {
    await lastValueFrom(
      interceptor.intercept(gqlContext(fieldName), handler(of({ url: 'u' }))),
    );

    expect(inc).toHaveBeenCalledWith({
      domain: 'media',
      action,
      result: 'success',
    });
    expect(observe).toHaveBeenCalledWith(
      { domain: 'media', action, result: 'success' },
      expect.any(Number),
    );
  });

  it('records errors and rethrows them', async () => {
    const boom = new Error('minio down');

    await expect(
      lastValueFrom(
        interceptor.intercept(
          gqlContext('presignedGetObject'),
          handler(throwError(() => boom)),
        ),
      ),
    ).rejects.toBe(boom);

    expect(inc).toHaveBeenCalledWith({
      domain: 'media',
      action: 'read',
      result: 'error',
    });
  });

  it('ignores unrelated GraphQL fields and non-GraphQL contexts', async () => {
    await lastValueFrom(
      interceptor.intercept(gqlContext('plans'), handler(of([]))),
    );
    await lastValueFrom(
      interceptor.intercept(
        { getType: () => 'http' } as unknown as ExecutionContext,
        handler(of([])),
      ),
    );

    expect(inc).not.toHaveBeenCalled();
    expect(observe).not.toHaveBeenCalled();
  });
});
