import { AsyncLocalStorage } from 'node:async_hooks';
import type { InternalContext } from '@kvads/common-module';

/**
 * Verified gateway context for the current gRPC call. The interceptor runs the
 * handler inside this store, so services (and the audit log) can read the
 * signed actor without threading it through every proto request.
 */
export const internalContextStorage = new AsyncLocalStorage<InternalContext>();

export function getInternalContext(): InternalContext | undefined {
  return internalContextStorage.getStore();
}
