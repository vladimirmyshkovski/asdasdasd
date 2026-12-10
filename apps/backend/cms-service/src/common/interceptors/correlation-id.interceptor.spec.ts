import { Metadata } from '@grpc/grpc-js';
import { CallHandler, ExecutionContext } from '@nestjs/common';
import { firstValueFrom, of } from 'rxjs';
import { getCorrelationId } from '../correlation';
import { CorrelationIdInterceptor } from './correlation-id.interceptor';

function context(metadata: Metadata): ExecutionContext {
  return {
    switchToRpc: () => ({
      getContext: () => metadata,
      getData: () => ({}),
    }),
  } as unknown as ExecutionContext;
}

const handler: CallHandler = { handle: () => of(getCorrelationId()) };

describe('CorrelationIdInterceptor', () => {
  it('uses the caller-provided x-request-id', async () => {
    const metadata = new Metadata();
    metadata.set('x-request-id', 'req-1');

    const result = await firstValueFrom(
      new CorrelationIdInterceptor().intercept(context(metadata), handler),
    );

    expect(result).toBe('req-1');
    expect(getCorrelationId()).toBeUndefined();
  });

  it('generates a uuid when the header is absent', async () => {
    const result = await firstValueFrom(
      new CorrelationIdInterceptor().intercept(
        context(new Metadata()),
        handler,
      ),
    );

    expect(result).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
  });
});
