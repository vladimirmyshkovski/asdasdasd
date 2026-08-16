/**
 * Reverse lookup from string to enum (for config-driven initialization).
 */
import { ProxyProviderName } from './proxy-provider.enum';

export const PROVIDER_NAMES: readonly ProxyProviderName[] = [
  ProxyProviderName.ASocks,
  ProxyProviderName.IPRoyal,
];

export function parseProviderName(raw: string): ProxyProviderName {
  switch (raw) {
    case 'ASocks':
      return ProxyProviderName.ASocks;
    case 'IPRoyal':
      return ProxyProviderName.IPRoyal;
    default:
      throw new Error(`Unknown provider name: ${raw}`);
  }
}
