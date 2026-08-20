/**
 * Public contract for ProxyClientService.
 *
 * Implemented by ProxyClientService. Kept as a separate file (not class)
 * to make the surface explicit and easy to mock in unit tests.
 */
import { AllocateProxyInput } from './dto/allocate-proxy.dto';
import { ProxySlot } from './dto/proxy-slot.dto';
import { TrafficStats } from './dto/traffic-stats.dto';

export interface ProxyClientService {
  allocateProxy(input: AllocateProxyInput): Promise<ProxySlot>;
  releaseProxy(slotId: string): Promise<void>;
  rotateProxy(slotId: string): Promise<ProxySlot>;
  getProxySlot(slotId: string): Promise<ProxySlot | null>;
  getTrafficStats(slotId: string): Promise<TrafficStats>;
}

/**
 * Injection token — used by telegram-service.
 */
export const PROXY_CLIENT_SERVICE = Symbol('PROXY_CLIENT_SERVICE');
