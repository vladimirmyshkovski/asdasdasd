import { Metadata } from '@grpc/grpc-js';
import { verifyInternalContext } from '@kvads/common-module';
import { correlationIdStorage } from '../correlation-id/correlation-id.context';
import {
  resolveGrpcDeadlineMs,
  withGrpcDeadline,
} from './with-grpc-deadline.helper';

describe('withGrpcDeadline', () => {
  afterEach(() => {
    delete process.env.INTERNAL_CONTEXT_SECRET;
  });

  function recordingService() {
    const calls: unknown[][] = [];
    const service = {
      ping: (...args: unknown[]) => {
        calls.push(args);
        return 'pong';
      },
    };
    return { calls, service };
  }

  it('appends metadata and a deadline after the request', () => {
    const { calls, service } = recordingService();
    const wrapped = withGrpcDeadline(service, 5_000);

    const before = Date.now();
    expect(wrapped.ping({ id: 1 })).toBe('pong');

    const [request, metadata, options] = calls[0] as [
      unknown,
      unknown,
      { deadline: number },
    ];
    expect(request).toEqual({ id: 1 });
    expect(metadata).toBeInstanceOf(Metadata);
    expect(options.deadline).toBeGreaterThanOrEqual(before + 5_000);
    expect(options.deadline).toBeLessThanOrEqual(Date.now() + 5_000);
  });

  it('signs the organization id the request carries', () => {
    process.env.INTERNAL_CONTEXT_SECRET = 'test-internal-secret';
    const { calls, service } = recordingService();
    const wrapped = withGrpcDeadline(service, 1_000);

    wrapped.ping({ organizationId: 'org-1' });

    const metadata = calls[0][1] as Metadata;
    const token = metadata.get('x-internal-context')[0] as string;
    expect(verifyInternalContext(token, 'test-internal-secret')).toMatchObject({
      organizationId: 'org-1',
    });
  });

  it('signs the acting account from the request context', () => {
    process.env.INTERNAL_CONTEXT_SECRET = 'test-internal-secret';
    const { calls, service } = recordingService();
    const wrapped = withGrpcDeadline(service, 1_000);

    correlationIdStorage.run(
      { organizationId: 'org-1', accountId: 'acc-1' },
      () => wrapped.ping({ organizationId: 'org-1' }),
    );

    const metadata = calls[0][1] as Metadata;
    const token = metadata.get('x-internal-context')[0] as string;
    expect(verifyInternalContext(token, 'test-internal-secret')).toMatchObject({
      organizationId: 'org-1',
      accountId: 'acc-1',
    });
  });

  it('sends no context for an org-less request', () => {
    process.env.INTERNAL_CONTEXT_SECRET = 'test-internal-secret';
    const { calls, service } = recordingService();
    const wrapped = withGrpcDeadline(service, 1_000);

    wrapped.ping({ id: 1 });

    expect((calls[0][1] as Metadata).get('x-internal-context')).toEqual([]);
  });

  it('forwards the correlation id from the request context', () => {
    const { calls, service } = recordingService();
    const wrapped = withGrpcDeadline(service, 1_000);

    correlationIdStorage.run({ correlationId: 'req-1' }, () =>
      wrapped.ping({ id: 1 }),
    );

    expect((calls[0][1] as Metadata).get('x-request-id')).toEqual(['req-1']);
  });

  it('sends no request id outside a request context', () => {
    const { calls, service } = recordingService();
    const wrapped = withGrpcDeadline(service, 1_000);

    wrapped.ping({ id: 1 });

    expect((calls[0][1] as Metadata).get('x-request-id')).toEqual([]);
  });

  it('passes non-function properties through', () => {
    const wrapped = withGrpcDeadline(
      { ping: () => 'pong', name: 'svc' },
      1_000,
    );

    expect(wrapped.name).toBe('svc');
  });

  it('falls back to a positive default when the env is invalid', () => {
    const previous = process.env.GRPC_CALL_DEADLINE_MS;
    process.env.GRPC_CALL_DEADLINE_MS = '-1';

    expect(resolveGrpcDeadlineMs()).toBe(10_000);

    process.env.GRPC_CALL_DEADLINE_MS = previous;
  });
});
