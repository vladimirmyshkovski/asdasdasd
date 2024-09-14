import { StringSession } from 'telegram/sessions';
import RedisConfig from './redis.config';
import CacheConfig from './cache.config';

export interface Config {
  telegramService: TelegramServiceConfig;
  redis: typeof RedisConfig;
  cache: typeof CacheConfig;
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
