import { Metadata } from '@grpc/grpc-js';
import { correlationIdStorage } from './correlation-id.context';

/**
 * Wrap a gRPC service proxy returned by `ClientGrpc.getService()` so that
 * every method call automatically attaches the per-request correlation ID
 * as gRPC metadata.
 *
 * Why a Proxy: `ts_proto`-generated client interfaces only accept a
 * single `request` argument per method, so injecting metadata directly at
 * the call site trips `Expected 1 arguments, but got 2`. Wrapping the
 * proxy object at the assignment site keeps the per-call signature
 * identical to the original while transparently adding metadata.
 *
 * Why in api-gateway and not in @kvads/common-module: the wrapper imports
 * `Metadata` from `@grpc/grpc-js`, which is a direct dependency of the
 * gateway but not of every downstream consumer of common-module.
 *
 * @example
 *   this.planGrpcService = wrapGrpcServiceWithMetadata(
 *     this.planServiceGrpcClient.getService<PlanServiceController>(
 *       PLAN_SERVICE_NAME,
 *     ),
 *   );
 */
export function wrapGrpcServiceWithMetadata<T extends object>(service: T): T {
  return new Proxy(service, {
    get(target, prop, receiver) {
      const original = Reflect.get(target, prop, receiver);
      if (typeof original !== 'function') {
        return original;
      }
      return (...args: unknown[]) => {
        const metadata = new Metadata();
        const store = correlationIdStorage.getStore();
        if (store?.correlationId) {
          metadata.add('x-request-id', store.correlationId);
        }
        // Tenant scope for downstream services. cms-service overwrites the
        // request's organizationId from this metadata and rejects a missing
        // value; other services ignore it today.
        if (store?.organizationId) {
          metadata.add('x-organization-id', store.organizationId);
        }
        // Cast through `unknown` so we can append the metadata argument
        // to whatever typed signature the underlying method exposes
        // (most ts_proto signatures take a single request, but the
        // gRPC transport itself happily accepts an optional trailing
        // metadata argument).
        return (original as (...a: unknown[]) => unknown).apply(target, [
          ...args,
          metadata,
        ]);
      };
    },
  });
}
