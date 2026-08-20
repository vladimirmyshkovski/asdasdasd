import { ProxySubType } from '../dto/proxy-sub-type.enum';

export interface AsocksConfig {
  apiKey: string;
  baseUrl: string;
}

export interface IproyalConfig {
  apiKey: string;
  baseUrl: string;
}

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
}

export interface ProxyClientConfig {
  asocks: AsocksConfig;
  iproyal: IproyalConfig;
  redis: RedisConfig;
  defaultStickyDurationMinutes: number;
  defaultProxySubType: ProxySubType;
}
