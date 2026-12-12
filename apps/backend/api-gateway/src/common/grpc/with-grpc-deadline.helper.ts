import { Metadata } from '@grpc/grpc-js';
import {
  INTERNAL_CONTEXT_HEADER,
  signInternalContext,
} from '@kvads/common-module';
import { correlationIdStorage } from '../correlation-id/correlation-id.context';

const DEFAULT_DEADLINE_MS = 10_000;

/** `GRPC_CALL_DEADLINE_MS` when it is a positive number, 10 s otherwise. */
export function resolveGrpcDeadlineMs(): number {
  const configured = Number(process.env.GRPC_CALL_DEADLINE_MS);
  return Number.isFinite(configured) && configured > 0
    ? configured
    : DEFAULT_DEADLINE_MS;
}

/**
 * Wrap a gRPC service proxy so every call carries a deadline and — when the
 * request is tenant-scoped — the gateway-signed organization id.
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
          buildMetadata(args[0]),
          { deadline: Date.now() + deadlineMs },
        ]);
    },
  });
}

/**
 * Sign the org and the acting account the gateway is about to send, and
 * forward the correlation id. auth-service overwrites the payload
 * `organizationId` with the signed value, so a caller cannot claim another
 * tenant without the shared secret; the signed `accountId` is the actor its
 * audit log records. Error logs carry the same `x-request-id` as the gateway
 * request.
 */
function buildMetadata(request: unknown): Metadata {
  const metadata = new Metadata();
  const correlationId = correlationIdStorage.getStore()?.correlationId;
  if (correlationId) {
    metadata.add('x-request-id', correlationId);
  }
  const organizationId =
    typeof (request as { organizationId?: unknown })?.organizationId ===
    'string'
      ? (request as { organizationId: string }).organizationId
      : '';
  const secret = process.env.INTERNAL_CONTEXT_SECRET;
  if (organizationId && secret) {
    const accountId = correlationIdStorage.getStore()?.accountId;
    metadata.add(
      INTERNAL_CONTEXT_HEADER,
      signInternalContext(organizationId, secret, accountId),
    );
  }
  return metadata;
}
