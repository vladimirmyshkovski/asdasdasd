import { StringSession } from 'telegram/sessions';

export interface Config {
  telegramService: TelegramServiceConfig;
  proxy: ProxyConfig;
}

export interface TelegramServiceConfigClientOptions {
  connectionRetries: number;
}

export interface TelegramServiceConfig {
  apiId: number;
  apiHash: string;
  session: string;
  stringSession: StringSession;
  options: TelegramServiceConfigClientOptions;
}

export interface ProxyConfig {
  enabled: boolean;
  asocksApiKey: string;
  iproyalApiKey: string;
}
