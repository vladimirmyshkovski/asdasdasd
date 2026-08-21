/**
 * @kvads/proxy-client-module — public surface.
 *
 * Consumers import `ProxyClientModule`, `ProxyClientService`, and the
 * `ProxyProviderName` / `ProxySubType` enums. Implementation details
 * (`src/providers/*`, `src/storage/*`) stay internal.
 */
export { ProxyClientModule } from './proxy-client.module';
export { ProxyClientService } from './proxy-client.service';
export { ProxyProviderName } from './providers/proxy-provider.enum';
export { ProxySubType } from './dto/proxy-sub-type.enum';
export { AllocateProxyInput } from './dto/allocate-proxy.dto';
export { ProxySlot } from './dto/proxy-slot.dto';
export { TrafficStats } from './dto/traffic-stats.dto';
export { ProxyError } from './errors/proxy.errors';
export { ProxyErrorCode } from './errors/proxy.errors';
export { asocksConfig } from './config/asocks.config';
export { iproyalConfig } from './config/iproyal.config';
export { redisConfig } from './config/redis.config';
