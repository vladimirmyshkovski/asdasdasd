import { Metadata } from '@grpc/grpc-js';

const DEFAULT_DEADLINE_MS = 10_000;

/** `GRPC_CALL_DEADLINE_MS` when it is a positive number, 10 s otherwise. */
export function resolveGrpcDeadlineMs(): number {
  const configured = Number(process.env.GRPC_CALL_DEADLINE_MS);
  return Number.isFinite(configured) && configured > 0
    ? configured
    : DEFAULT_DEADLINE_MS;
}

/**
 * Wrap a gRPC service proxy so every call carries a deadline.
 *
 * Nest's gRPC client spreads the call args positionally before its own
 * callback: `client.method(...args, callback)`. The raw `@grpc/grpc-js`
 * signature is `(request, metadata, options, callback)`, so we append a real
 * `Metadata` (passing `undefined` would make grpc-js treat the options object
 * as metadata) and `{ deadline }`.
 *
 * Only for services whose call sites pass the request alone — all auth
 * clients today. A call site that already appends metadata would get it twice.
 *
 * @example
 *   this.accountClient.getService(...)  // onModuleInit
 *   withGrpcDeadline(this.accountClient.getService<AccountServiceClient>(...))
 */
export function withGrpcDeadline<T extends object>(
  service: T,
  deadlineMs: number = resolveGrpcDeadlineMs(),
): T {
  return new Proxy(service, {
    get(target, prop, receiver) {
      const original = Reflect.get(target, prop, receiver);
      if (typeof original !== 'function') {
        return original;
      }
      return (...args: unknown[]) =>
        (original as (...a: unknown[]) => unknown).apply(target, [
          ...args,
          new Metadata(),
          { deadline: Date.now() + deadlineMs },
        ]);
    },
  });
}
