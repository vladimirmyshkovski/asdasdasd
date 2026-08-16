import { Inject, Injectable, Logger } from '@nestjs/common';
import { ProxyProvider } from './proxy-provider.interface';
import { ProxyProviderName } from './proxy-provider.enum';
import { ProxySubType } from '../dto/proxy-sub-type.enum';
import { ConfigurationError } from '../errors/configuration-error';

/**
 * Registry of all available ProxyProvider instances.
 *
 * Strategy Pattern: ProxyClientService depends ONLY on this registry —
 * never on concrete ASocksProvider / IPRoyalProvider.
 *
 * Multi-binding approach: ProxyClientModule uses `useFactory + inject` to
 * pass both concrete providers as a single array via PROVIDERS_TOKEN.
 * This works with NestJS 11 (no `multi: true` Provider property).
 */
@Injectable()
export class ProxyProviderRegistry {
  /**
   * DI token for the array of registered providers. Exported so ProxyClientModule
   * can reference it directly (avoids stringly-typed tokens).
   */
  public static readonly PROVIDERS_TOKEN = Symbol('PROXY_PROVIDERS');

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

  private readonly providers: Map<ProxyProviderName, ProxyProvider>;
  private readonly logger = new Logger(ProxyProviderRegistry.name);

  constructor(
    @Inject(ProxyProviderRegistry.PROVIDERS_TOKEN)
    allProviders: ProxyProvider[],
  ) {
    this.providers = new Map();
    for (const p of allProviders ?? []) {
      this.providers.set(p.name, p);
    }
    this.logger.log(
      `ProxyProviderRegistry initialized with: ${Array.from(
        this.providers.keys(),
      ).join(', ') || '(none)'}`,
    );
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

    const fallback = this.getProvidersBySubType(proxySubType);
    if (fallback.length > 0) return fallback[0];

    throw new ConfigurationError(
      `No registered provider supports sub-type ${proxySubType}`,
    );
  }
}
