import { CallHandler, ExecutionContext } from '@nestjs/common';
import { Counter, register } from 'prom-client';
import { lastValueFrom, of, throwError } from 'rxjs';
import { resolveMetricsPort } from './rpc-metrics';
import { RpcMetricsInterceptor } from './rpc-metrics.interceptor';

function contextWith(method: string): ExecutionContext {
  return {
    getHandler: () => ({ name: method }),
  } as unknown as ExecutionContext;
}

function nextOf(source: 'success' | 'error'): CallHandler {
  return {
    handle: () =>
      source === 'success' ? of('ok') : throwError(() => new Error('boom')),
  };
}

async function count(method: string, result: string): Promise<number> {
  const counter = register.getSingleMetric(
    'kvads_auth_service_rpc_total',
  ) as Counter<'method' | 'result'>;
  const values = await counter.get();
  return (
    values.values.find(
      (value) =>
        value.labels.method === method && value.labels.result === result,
    )?.value ?? 0
  );
}

describe('RpcMetricsInterceptor', () => {
  const interceptor = new RpcMetricsInterceptor();

  it('counts a successful RPC', async () => {
    await lastValueFrom(
      interceptor.intercept(contextWith('metricsSuccess'), nextOf('success')),
    );

    expect(await count('metricsSuccess', 'success')).toBe(1);
    expect(await count('metricsSuccess', 'error')).toBe(0);
  });

  it('counts a failed RPC and rethrows the error', async () => {
    await expect(
      lastValueFrom(
        interceptor.intercept(contextWith('metricsFailure'), nextOf('error')),
      ),
    ).rejects.toThrow('boom');

    expect(await count('metricsFailure', 'error')).toBe(1);
    expect(await count('metricsFailure', 'success')).toBe(0);
  });
});

describe('resolveMetricsPort', () => {
  afterEach(() => {
    delete process.env.AUTH_METRICS_PORT;
  });

  it('is disabled when the port is unset', () => {
    expect(resolveMetricsPort()).toBeNull();
  });

  it('accepts a valid port', () => {
    process.env.AUTH_METRICS_PORT = '9464';
    expect(resolveMetricsPort()).toBe(9464);
  });

  it('fails fast on an invalid port', () => {
    process.env.AUTH_METRICS_PORT = '70000';
    expect(() => resolveMetricsPort()).toThrow('Invalid AUTH_METRICS_PORT');
  });
});
