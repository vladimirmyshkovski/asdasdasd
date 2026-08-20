import { ProxyError, ProxyErrorCode } from './proxy.errors';

export class ProviderError extends ProxyError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(ProxyErrorCode.ProviderApiError, message, details);
    this.name = 'ProviderError';
    Object.setPrototypeOf(this, ProviderError.prototype);
  }
}
