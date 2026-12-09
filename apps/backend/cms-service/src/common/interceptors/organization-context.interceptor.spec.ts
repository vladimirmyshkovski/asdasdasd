import { Metadata } from '@grpc/grpc-js';
import { CallHandler, ExecutionContext } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { of } from 'rxjs';
import {
  ORGANIZATION_ID_METADATA_KEY,
  OrganizationContextInterceptor,
} from './organization-context.interceptor';

function rpcContext(input: {
  data?: Record<string, unknown>;
  metadata?: Metadata;
  className?: string;
}): ExecutionContext {
  return {
    getType: () => 'rpc',
    getClass: () => ({ name: input.className ?? 'ContentController' }),
    switchToRpc: () => ({
      getContext: () => input.metadata ?? new Metadata(),
      getData: () => input.data ?? {},
    }),
  } as unknown as ExecutionContext;
}

const next: CallHandler = { handle: () => of('ok') };

describe('OrganizationContextInterceptor', () => {
  const interceptor = new OrganizationContextInterceptor();

  it('overwrites the payload organizationId from metadata', () => {
    const metadata = new Metadata();
    metadata.set(ORGANIZATION_ID_METADATA_KEY, 'org-from-metadata');
    const data = { organizationId: 'org-from-payload' };

    interceptor.intercept(rpcContext({ data, metadata }), next).subscribe();

    expect(data.organizationId).toBe('org-from-metadata');
  });

  it('rejects an RPC without metadata', () => {
    expect(() => interceptor.intercept(rpcContext({}), next)).toThrow(
      RpcException,
    );
  });

  it('lets health probes through without tenant metadata', () => {
    const result: unknown[] = [];
    interceptor
      .intercept(rpcContext({ className: 'HealthController' }), next)
      .subscribe((value) => result.push(value));

    expect(result).toEqual(['ok']);
  });

  it('ignores non-rpc contexts', () => {
    const httpContext = {
      getType: () => 'http',
    } as unknown as ExecutionContext;
    const result: unknown[] = [];
    interceptor
      .intercept(httpContext, next)
      .subscribe((value) => result.push(value));

    expect(result).toEqual(['ok']);
  });
});
