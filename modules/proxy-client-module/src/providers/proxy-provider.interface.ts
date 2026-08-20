import { ProxySubType } from '../dto/proxy-sub-type.enum';
import { ProxyProviderName } from './proxy-provider.enum';

/**
 * Provider input — what ProxyClientService sends to providers.
 * Provider-agnostic by design.
 */
export interface AllocateSlotInput {
  countryCode: string;
  proxySubType: ProxySubType;
  stickyDurationMinutes: number;
  organizationId: string;
}

/**
 * Provider output — credentials for MTProto connection.
 * Same shape regardless of which provider returns it.
 */
export interface ProxySlotCredentials {
  host: string;
  port: number;
  username: string;
  password: string;
  stickySessionId: string;
  countryCode: string;
  proxySubType: ProxySubType;
  expiresAt: Date;
}

/**
 * Opaque reference to a provider-side session. Used by release/rotate/stats.
 */
export interface ProviderSessionRef {
  stickySessionId: string;
}

/**
 * Provider-level traffic stats (provider-specific shape, mapped to TrafficStats DTO).
 */
export interface ProviderTrafficStatsRaw {
  bytesSent: number;
  bytesReceived: number;
}

/**
 * ProxyProvider — STRATEGY interface.
 *
 * All concrete providers (ASocks, IPRoyal, future Bright Data, Mobile Proxies,
 * SIM-ферма) implement this. ProxyClientService does NOT know which provider
 * it's talking to. Adding a provider = new adapter class + DI binding — no
 * changes to ProxyClientService body.
 */
export interface ProxyProvider {
  readonly name: ProxyProviderName;
  readonly supportedSubTypes: readonly ProxySubType[];

  allocateSlot(input: AllocateSlotInput): Promise<ProxySlotCredentials>;
  releaseSlot(sessions: ProviderSessionRef): Promise<void>;
  rotateIp(
    sessions: ProviderSessionRef,
    input: AllocateSlotInput,
  ): Promise<ProxySlotCredentials>;
  getTrafficStats(
    sessions: ProviderSessionRef,
  ): Promise<ProviderTrafficStatsRaw>;
}

/**
 * Multi-binding token. ProxyProviderRegistry injects all providers via this.
 * Used in ProxyClientModule: `{ provide: PROXY_PROVIDER, useClass: ..., multi: true }`.
 */
export const PROXY_PROVIDER = Symbol('PROXY_PROVIDER');
