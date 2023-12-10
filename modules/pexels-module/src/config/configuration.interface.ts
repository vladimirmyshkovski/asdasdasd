export interface RedisConfig {
  url: string;
}

export interface CacheConfig {
  ttl: number;
  max: number;
}

export interface PexelsConfig {
  redis: RedisConfig;
  cache: CacheConfig;
  auth_token: string;
}
