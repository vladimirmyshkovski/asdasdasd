import { ProxyError, ProxyErrorCode } from './proxy.errors';

export class ProviderError extends ProxyError {
  constructor(
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(ProxyErrorCode.PROVIDER_API_ERROR, message, details);
    this.name = 'ProviderError';
    Object.setPrototypeOf(this, ProviderError.prototype);
  }
}
