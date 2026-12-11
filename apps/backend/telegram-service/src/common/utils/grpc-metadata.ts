import { Metadata } from '@grpc/grpc-js';

export const ORGANIZATION_ID_METADATA_KEY = 'x-organization-id';

/**
 * Wraps a gRPC service proxy so that every call carries the tenant scope as
 * gRPC metadata.
 *
 * cms-service overwrites the `organizationId` of the request with this
 * metadata and rejects calls without it, so the metadata is not optional for
 * the auto-import: the organization of the channel is the only source of the
 * tenant scope.
 *
 * Why a Proxy: the `ts_proto` generated client interfaces accept a single
 * `request` argument, so passing the metadata directly at the call site
 * trips `Expected 1 arguments, but got 2`. Wrapping the proxy keeps the
 * per-call signature identical and adds the metadata transparently.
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
        const request = args[0] as { organizationId?: string } | undefined;
        if (request?.organizationId) {
          metadata.add(ORGANIZATION_ID_METADATA_KEY, request.organizationId);
        }
        return (original as (...a: unknown[]) => unknown).apply(target, [
          ...args,
          metadata,
        ]);
      };
    },
  });
}
