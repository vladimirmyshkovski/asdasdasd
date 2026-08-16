import { ProxyError, ProxyErrorCode } from './proxy.errors';

export class ProxyExpiredError extends ProxyError {
  constructor(slotId: string, details?: Record<string, unknown>) {
    super(
      ProxyErrorCode.SLOT_EXPIRED,
      `Proxy slot '${slotId}' has expired (Redis TTL reached)`,
      { slotId, ...details },
    );
    this.name = 'ProxyExpiredError';
    Object.setPrototypeOf(this, ProxyExpiredError.prototype);
  }
}
