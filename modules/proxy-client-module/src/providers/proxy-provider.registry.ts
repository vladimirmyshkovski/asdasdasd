import { Inject, Injectable } from '@nestjs/common';
import {
  ProxyProvider,
  PROXY_PROVIDER,
} from './proxy-provider.interface';
import { ProxyProviderName } from './proxy-provider.enum';
import { ProxySubType } from '../dto/proxy-sub-type.enum';
import { ConfigurationError } from '../errors/configuration-error';

/**
 * Registry of all available ProxyProvider instances.
 *
 * Strategy Pattern: ProxyClientService depends ONLY on this registry —
 * never on concrete ASocksProvider / IPRoyalProvider.
 */
@Injectable()
export class ProxyProviderRegistry {
  private readonly providers: Map<ProxyProviderName, ProxyProvider>;

  // Default priority table — Mobile → ASocks, Residential → IPRoyal.
  // Future sub-types get default [ASocks] until we add more providers.
  private static readonly DEFAULT_PRIORITY: Record<
    ProxySubType,
    readonly ProxyProviderName[]
  > = {
    [ProxySubType.Mobile]: [ProxyProviderName.ASocks],
    [ProxySubType.Residential]: [
      ProxyProviderName.IPRoyal,
      ProxyProviderName.ASocks,
    ],
    [ProxySubType.ISP]: [ProxyProviderName.IPRoyal],
  };

  constructor(
    @Inject(PROXY_PROVIDER) allProviders: ProxyProvider[],
  ) {
    this.providers = new Map();
    for (const p of allProviders ?? []) {
      this.providers.set(p.name, p);
    }
  }

  getProvider(name: ProxyProviderName): ProxyProvider {
    const p = this.providers.get(name);
    if (!p) {
      throw new ConfigurationError(
        `Provider ${name} is not registered. Available: ${Array.from(
          this.providers.keys(),
        ).join(', ')}`,
      );
    }
    return p;
  }

  getProvidersBySubType(subType: ProxySubType): ProxyProvider[] {
    return Array.from(this.providers.values()).filter((p) =>
      p.supportedSubTypes.includes(subType),
    );
  }

  /**
   * Pick a provider for allocation.
   *
   * - If `explicit` set: must be registered AND must support the requested subType.
   * - Otherwise: walk DEFAULT_PRIORITY for the subType, return the first registered
   *   provider that supports it.
   */
  getRecommendedProvider(
    proxySubType: ProxySubType,
    explicit?: ProxyProviderName,
  ): ProxyProvider {
    if (explicit !== undefined) {
      const p = this.getProvider(explicit);
      if (!p.supportedSubTypes.includes(proxySubType)) {
        throw new ConfigurationError(
          `Provider ${explicit} does not support sub-type ${proxySubType}. Supported: ${p.supportedSubTypes.join(', ')}`,
        );
      }
      return p;
    }

    const priority = ProxyProviderRegistry.DEFAULT_PRIORITY[proxySubType];
    for (const name of priority) {
      const p = this.providers.get(name);
      if (p && p.supportedSubTypes.includes(proxySubType)) {
        return p;
      }
    }

    // Last-resort: any provider supporting this sub-type, in registration order.
    const fallback = this.getProvidersBySubType(proxySubType);
    if (fallback.length > 0) return fallback[0];

    throw new ConfigurationError(
      `No registered provider supports sub-type ${proxySubType}`,
    );
  }
}
