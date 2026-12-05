import { z } from 'zod';

/**
 * Zod schema for billing-service runtime configuration.
 *
 * Fails fast on module load: if any required env var is missing or invalid,
 * the service throws with a structured error before accepting any traffic.
 *
 * Required env vars (no defaults): POSTHOG_API_KEY, NOVU_API_KEY, NOWPAYMENTS_API_KEY
 * Optional with defaults: REDIS_HOST/PORT, POSTHOG_HOST, NOWPAYMENTS_BASE_URL,
 *                          GEL_DATABASE, NODE_ENV, PORT, SENTRY_DSN
 *
 * Delete history: this file used to ship with hardcoded Telegram session
 * credentials (apiId 24977168, apiHash 8b5aa7b901c8ed3f23c0f1025d77dcf5,
 * session 1AgAOMTQ5...). Those were deleted in #138 — billing-service has
 * no Telegram integration.
 */
const billingConfigSchema = z.object({
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  port: z.coerce.number().int().positive().default(4005),
  database: z.string().min(1).default('billing'),
  redis: z.object({
    host: z.string().min(1).default('localhost'),
    port: z.coerce.number().int().positive().default(6379),
  }),
  posthog: z.object({
    apiKey: z.string().min(1, 'POSTHOG_API_KEY is required'),
    host: z.string().url().default('https://us.i.posthog.com'),
  }),
  novu: z.object({
    apiKey: z.string().min(1, 'NOVU_API_KEY is required'),
  }),
  nowPayments: z.object({
    apiKey: z.string().min(1, 'NOWPAYMENTS_API_KEY is required'),
    baseUrl: z.string().url().default('https://api.nowpayments.io/v1'),
    webhookSecret: z.string().min(1, 'NOWPAYMENTS_WEBHOOK_SECRET is required'),
    // Shared with api-gateway. Empty = reject all gRPC webhook calls.
    internalWebhookSecret: z.string().default(''),
  }),
  sentry: z.object({
    dsn: z.string().url().optional(),
    environment: z.string().default('development'),
  }),
});

const rawConfig = {
  nodeEnv: process.env.NODE_ENV,
  port: process.env.PORT,
  database: process.env.GEL_DATABASE,
  redis: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
  },
  posthog: {
    apiKey: process.env.POSTHOG_API_KEY,
    host: process.env.POSTHOG_HOST,
  },
  novu: {
    apiKey: process.env.NOVU_API_KEY,
  },
  nowPayments: {
    apiKey: process.env.NOWPAYMENTS_API_KEY,
    baseUrl: process.env.NOWPAYMENTS_BASE_URL,
    webhookSecret: process.env.NOWPAYMENTS_WEBHOOK_SECRET,
    internalWebhookSecret: process.env.INTERNAL_WEBHOOK_SECRET,
  },
  sentry: {
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
  },
};

const result = billingConfigSchema.safeParse(rawConfig);
if (!result.success) {
  const errors = result.error.flatten().fieldErrors;
  console.error('Invalid billing-service configuration:');
  console.error(JSON.stringify(errors, null, 2));
  throw new Error('Invalid billing-service configuration. See errors above.');
}

export const config = result.data;

export default () => config;
