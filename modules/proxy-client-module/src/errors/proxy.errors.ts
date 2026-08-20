/**
 * Base error class for proxy-client-module.
 *
 * Internal (not NestJS HttpException) — consumers handle translation.
 */
export enum ProxyErrorCode {
  ProviderNotFound = 'PROVIDER_NOT_FOUND',
  SubtypeNotSupported = 'SUBTYPE_NOT_SUPPORTED',
  AllocationFailed = 'ALLOCATION_FAILED',
  SlotNotFound = 'SLOT_NOT_FOUND',
  SlotExpired = 'SLOT_EXPIRED',
  RotationFailed = 'ROTATION_FAILED',
  ReleaseFailed = 'RELEASE_FAILED',
  TrafficStatsFailed = 'TRAFFIC_STATS_FAILED',
  ConfigurationError = 'CONFIGURATION_ERROR',
  ProviderApiError = 'PROVIDER_API_ERROR',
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
