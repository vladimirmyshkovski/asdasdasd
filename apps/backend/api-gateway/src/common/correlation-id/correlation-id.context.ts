import { AsyncLocalStorage } from 'node:async_hooks';

/**
 * Per-request state carried through async boundaries. Currently holds the
 * correlation ID minted by `correlation-id.middleware.ts` so downstream
 * gRPC client calls can attach it to the outgoing metadata without
 * threading it explicitly through every service signature.
 *
 * Why: `parseGRPCResponse` and its gRPC callers don't accept a request
 * context today. ALS lets interceptors set the id once per request;
 * services then read it synchronously when building gRPC Metadata.
 */
export interface CorrelationIdStore {
  correlationId?: string;
}

export const correlationIdStorage = new AsyncLocalStorage<CorrelationIdStore>();
