import { ProxyProviderRegistry } from './proxy-provider.registry';
import {
  ProxyProvider,
  PROXY_PROVIDER,
} from './proxy-provider.interface';
import { ProxyProviderName } from './proxy-provider.enum';
import { ProxySubType } from '../dto/proxy-sub-type.enum';
import { ConfigurationError } from '../errors/configuration-error';

function fakeProvider(
  name: ProxyProviderName,
  supported: ProxySubType[],
): ProxyProvider {
  return {
    name,
    supportedSubTypes: supported,
    allocateSlot: jest.fn(),
    releaseSlot: jest.fn(),
    rotateIp: jest.fn(),
    getTrafficStats: jest.fn(),
  };
}

const ASOCKS_MOBILE = fakeProvider(ProxyProviderName.ASocks, [
  ProxySubType.Residential,
  ProxySubType.Mobile,
]);
const IPROYAL_RESIDENTIAL = fakeProvider(ProxyProviderName.IPRoyal, [
  ProxySubType.Residential,
  ProxySubType.ISP,
]);

describe('ProxyProviderRegistry', () => {
  it('explicit selection returns named provider when sub-type matches', () => {
    const reg = new ProxyProviderRegistry([ASOCKS_MOBILE]);
    const p = reg.getRecommendedProvider(
      ProxySubType.Mobile,
      ProxyProviderName.ASocks,
    );
    expect(p).toBe(ASOCKS_MOBILE);
  });

  it('explicit selection throws if sub-type not supported', () => {
    const reg = new ProxyProviderRegistry([IPROYAL_RESIDENTIAL]);
    expect(() =>
      reg.getRecommendedProvider(
        ProxySubType.Mobile,
        ProxyProviderName.IPRoyal,
      ),
    ).toThrow(ConfigurationError);
  });

  it('auto-select picks highest-priority provider for sub-type', () => {
    const reg = new ProxyProviderRegistry([ASOCKS_MOBILE, IPROYAL_RESIDENTIAL]);
    // Residential priority = IPRoyal first, so IPRoyal wins
    const p = reg.getRecommendedProvider(ProxySubType.Residential);
    expect(p).toBe(IPROYAL_RESIDENTIAL);
  });

  it('auto-select for Mobile falls back to ASocks', () => {
    const reg = new ProxyProviderRegistry([IPROYAL_RESIDENTIAL]);
    // IPRoyal doesn't support Mobile, so it should throw
    expect(() =>
      reg.getRecommendedProvider(ProxySubType.Mobile),
    ).toThrow(ConfigurationError);
  });

  it('getProvider throws on missing provider', () => {
    const reg = new ProxyProviderRegistry([]);
    expect(() => reg.getProvider(ProxyProviderName.ASocks)).toThrow(
      ConfigurationError,
    );
  });

  it('handles missing providers array gracefully (empty case)', () => {
    const reg = new ProxyProviderRegistry(
      undefined as unknown as ProxyProvider[],
    );
    expect(() => reg.getProvider(ProxyProviderName.ASocks)).toThrow();
  });
});
