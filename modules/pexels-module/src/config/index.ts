import redisConfig from './redis.config';
import cacheConfig from './cache.config';
import pexelsConfig from './pexels.config';

export type RedisConfig = ReturnType<typeof redisConfig>;
export type CacheConfig = ReturnType<typeof cacheConfig>;
export type PexelsConfig = ReturnType<typeof pexelsConfig>;

export { redisConfig, cacheConfig, pexelsConfig };
