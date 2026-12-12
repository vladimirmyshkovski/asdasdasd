import { AsyncLocalStorage } from 'node:async_hooks';

/**
 * Per-request state carried through async boundaries. Holds the correlation
 * ID minted by `correlation-id.middleware.ts` plus the organization resolved
 * by the auth guards, so downstream gRPC client calls can attach both to the
 * outgoing metadata without threading them through every service signature.
 *
 * Why: `parseGRPCResponse` and its gRPC callers don't accept a request
 * context today. ALS lets interceptors set the values once per request;
 * services then read them synchronously when building gRPC Metadata.
 */
export interface CorrelationIdStore {
  correlationId?: string;
  organizationId?: string;
  /** Authenticated account, signed into the internal context as the actor. */
  accountId?: string;
}

export const correlationIdStorage = new AsyncLocalStorage<CorrelationIdStore>();
