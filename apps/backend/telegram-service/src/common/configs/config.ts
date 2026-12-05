import { z } from 'zod';
import type { Config } from './config.interface';
import { StringSession } from 'telegram/sessions';

/**
 * Proxy env-var schema (T1-TS-2 audit).
 *
 * Fail-fast at boot if `TELEGRAM_USE_PROXY=true` but neither
 * `ASOCKS_API_KEY` nor `IPROYAL_API_KEY` is set — otherwise the app
 * silently boots without proxy and MTProto logins cascade-ban
 * (PHONE_NUMBER_BANNED) on datacenter IP.
 */
export const ProxyEnvSchema = z
  .object({
    TELEGRAM_USE_PROXY: z
      .enum(['true', 'false'])
      .default('false')
      .transform((value) => value === 'true'),
    ASOCKS_API_KEY: z.string().optional(),
    IPROYAL_API_KEY: z.string().optional(),
  })
  .refine(
    (data) =>
      !data.TELEGRAM_USE_PROXY || data.ASOCKS_API_KEY || data.IPROYAL_API_KEY,
    {
      message:
        'TELEGRAM_USE_PROXY=true requires ASOCKS_API_KEY or IPROYAL_API_KEY',
    },
  );

const proxyEnv = ProxyEnvSchema.parse({
  TELEGRAM_USE_PROXY: process.env.TELEGRAM_USE_PROXY,
  ASOCKS_API_KEY: process.env.ASOCKS_API_KEY,
  IPROYAL_API_KEY: process.env.IPROYAL_API_KEY,
});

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
  proxy: {
    enabled: proxyEnv.TELEGRAM_USE_PROXY,
    asocksApiKey: proxyEnv.ASOCKS_API_KEY ?? '',
    iproyalApiKey: proxyEnv.IPROYAL_API_KEY ?? '',
  },
};

export default (): Config => config;
