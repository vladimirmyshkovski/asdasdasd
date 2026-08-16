import { ProxyError, ProxyErrorCode } from './proxy.errors';

export class ProxyNotFoundError extends ProxyError {
  constructor(slotId: string, details?: Record<string, unknown>) {
    super(
      ProxyErrorCode.SLOT_NOT_FOUND,
      `Proxy slot '${slotId}' not found (may have expired or been released)`,
      { slotId, ...details },
    );
    this.name = 'ProxyNotFoundError';
    Object.setPrototypeOf(this, ProxyNotFoundError.prototype);
  }
}
