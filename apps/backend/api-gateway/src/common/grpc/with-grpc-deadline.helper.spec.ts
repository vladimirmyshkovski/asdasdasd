import { Metadata } from '@grpc/grpc-js';
import {
  resolveGrpcDeadlineMs,
  withGrpcDeadline,
} from './with-grpc-deadline.helper';

describe('withGrpcDeadline', () => {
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
