/**
 * Base error class for proxy-client-module.
 *
 * Internal (not NestJS HttpException) — consumers handle translation.
 */
export enum ProxyErrorCode {
  PROVIDER_NOT_FOUND = 'PROVIDER_NOT_FOUND',
  SUBTYPE_NOT_SUPPORTED = 'SUBTYPE_NOT_SUPPORTED',
  ALLOCATION_FAILED = 'ALLOCATION_FAILED',
  SLOT_NOT_FOUND = 'SLOT_NOT_FOUND',
  SLOT_EXPIRED = 'SLOT_EXPIRED',
  ROTATION_FAILED = 'ROTATION_FAILED',
  RELEASE_FAILED = 'RELEASE_FAILED',
  TRAFFIC_STATS_FAILED = 'TRAFFIC_STATS_FAILED',
  CONFIGURATION_ERROR = 'CONFIGURATION_ERROR',
  PROVIDER_API_ERROR = 'PROVIDER_API_ERROR',
}

export class ProxyError extends Error {
  public readonly code: ProxyErrorCode;
  public readonly details?: Record<string, unknown>;

  constructor(
    code: ProxyErrorCode,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ProxyError';
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, ProxyError.prototype);
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details,
    };
  }
}
