import CacheConfig from './cache.config';
import RedisConfig from './redis.config';
import type { Config } from './config.interface';
import { StringSession } from 'telegram/sessions';

const config: Config = {
  telegramService: {
    apiId: parseInt(`${process.env.TELEGRAM_DEFAULT_API_ID}`) || 24977168,
    apiHash:
      process.env.TELEGRAM_DEFAULT_API_HASH ||
      '8b5aa7b901c8ed3f23c0f1025d77dcf5',
    session:
      '1AgAOMTQ5LjE1NC4xNjcuNDEBu0g3RmR16Wd24MAzpbojAWzzagTVfi81Ha8Y2Ktw4UqvtkWO',
    stringSession: new StringSession(
      '1AgAOMTQ5LjE1NC4xNjcuNDEBu0g3RmR16Wd24MAzpbojAWzzagTVfi81Ha8Y2Ktw4UqvtkWO/LCYg061YRgibfMwO+jeiE5RmEHau6ttVl0Way/Z1oWiNLffobJqgaWey4NJCqbOnHw5aNu14qGEw3OT8SO4ONNQch3kuMcYs53C+JvD7c6HKKEQHNdt461S544yn27GBoqqMDqKANaDNkGQiZjMlZCkDJ7xjqW0qagIavkDEZsX1X/QeinVUMKdRuuAB96rPe0eLi0yTk//5Cu71q0AMNz6g/7BpMtFtoReBilMDx/kL4VOE2alleyVl1PtKlVrO3HcpQkiLmlFZqQMQl5L0nkx9eq2uP6EA7VgpKg=',
    ),
    options: {
      connectionRetries: 5,
    },
  },
  redis: () => ({
    url: 'redis://localhost:6379',
  }),
  cache: () => ({
    ttl: 1000,
    max: 1000,
  }),
};

export default (): Config => config;
