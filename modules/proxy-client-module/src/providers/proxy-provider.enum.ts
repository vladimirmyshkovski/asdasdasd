/**
 * Provider names. Add new providers here + implement ProxyProvider interface.
 * NEVER add `if (provider === 'ASocks')` in ProxyClientService — always
 * go through ProxyProviderRegistry.
 */
export enum ProxyProviderName {
  ASocks = 'ASocks',
  IPRoyal = 'IPRoyal',
}
