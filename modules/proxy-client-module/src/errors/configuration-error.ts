import { ProxyError, ProxyErrorCode } from './proxy.errors';

export class ConfigurationError extends ProxyError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(ProxyErrorCode.ConfigurationError, message, details);
    this.name = 'ConfigurationError';
    Object.setPrototypeOf(this, ConfigurationError.prototype);
  }
}
