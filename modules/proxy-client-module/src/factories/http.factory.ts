import { HttpService } from '@nestjs/axios';
import { AxiosError } from 'axios';
import axiosRetry from 'axios-retry';

/**
 * Shared HTTP client configuration for all providers.
 *
 * - 10s timeout
 * - 3 retries on transient failures (network, 5xx, 429)
 * - User-Agent for provider logs
 *
 * Auth header style depends on provider:
 *  - ASocks: `X-API-Key: <key>`
 *  - IPRoyal: `Authorization: Bearer <key>`
 */
export interface HttpClientOptions {
  baseURL: string;
  apiKey: string;
  authHeader: 'x-api-key' | 'bearer';
  timeoutMs?: number;
  retries?: number;
}

export function configureHttpClient(
  http: HttpService,
  opts: HttpClientOptions,
): HttpService {
  const axios = http.axiosRef;
  axios.defaults.baseURL = opts.baseURL;
  axios.defaults.timeout = opts.timeoutMs ?? 10_000;
  axios.defaults.headers['User-Agent'] = 'kvads-proxy-client/0.0.1';

  if (opts.authHeader === 'bearer') {
    axios.defaults.headers['Authorization'] = `Bearer ${opts.apiKey}`;
  } else {
    axios.defaults.headers['X-API-Key'] = opts.apiKey;
  }

  axiosRetry(axios, {
    retries: opts.retries ?? 3,
    retryDelay: axiosRetry.exponentialDelay,
    retryCondition: (error: AxiosError) =>
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      (error.response?.status ?? 0) >= 500 ||
      error.response?.status === 429,
  });

  return http;
}

/**
 * Map an axios error to a ProviderError-friendly shape.
 * Provider adapters use this to normalize errors before mapping to ProxyError.
 */
export interface ProviderApiError {
  statusCode: number | undefined;
  message: string;
  raw?: unknown;
}

export function mapAxiosError(error: unknown): ProviderApiError {
  if (error instanceof AxiosError) {
    return {
      statusCode: error.response?.status,
      message: error.message,
      raw: error.response?.data,
    };
  }
  if (error instanceof Error) {
    return { statusCode: undefined, message: error.message };
  }
  return { statusCode: undefined, message: 'Unknown error' };
}
