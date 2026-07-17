import { z } from 'zod';
import type { Config } from './config.interface';

/**
 * Runtime-validated configuration loaded from `process.env`.
 *
 * All defaults are SECURE for production — operators must opt-in to less
 * restrictive behaviour via env vars. Fail-fast on boot if a required
 * value is malformed so we don't ship a misconfigured gateway.
 *
 * Validation via Zod (already a transitive dep via `nestjs-zod` /
 * `@nestjs/config` consumers — no new dependency).
 */
const ConfigSchema = z.object({
  nest: z.object({
    // Default 4000 — matches the listen() call in main.ts. Previously
    // hardcoded as 3000 in config.ts and overridden to 4000 in main.ts,
    // which was inconsistent.
    port: z.coerce.number().int().min(1).max(65535).default(4000),
  }),
  cors: z.object({
    // Default: CORS disabled (empty allowlist). Operators MUST opt-in by
    // setting CORS_ALLOWED_ORIGINS to a comma-separated list of origins.
    // Previously this was `enabled: true` with no origin restriction,
    // which served `Access-Control-Allow-Origin: *` to every request —
    // unsafe in production behind credentials.
    enabled: z.coerce.boolean().default(false),
    allowedOrigins: z
      .string()
      .default('')
      .transform((s) =>
        s
          .split(',')
          .map((o) => o.trim())
          .filter((o) => o.length > 0),
      ),
  }),
  swagger: z.object({
    // Default off in production — set SWAGGER_ENABLED=true to enable.
    enabled: z.coerce.boolean().default(process.env.NODE_ENV !== 'production'),
    title: z.string().default('KVAD API'),
    description: z.string().default('KVAD API'),
    version: z.string().default('1.0'),
    path: z.string().default('api'),
  }),
  security: z.object({
    expiresIn: z.string().default('1d'),
    refreshIn: z.string().default('7d'),
    bcryptSaltOrRound: z.coerce.number().int().min(4).max(15).default(10),
  }),
});

const parsed = ConfigSchema.parse({
  nest: {
    port: process.env.PORT,
  },
  cors: {
    enabled: process.env.CORS_ENABLED,
    allowedOrigins: process.env.CORS_ALLOWED_ORIGINS,
  },
  swagger: {
    enabled: process.env.SWAGGER_ENABLED,
    title: process.env.SWAGGER_TITLE,
    description: process.env.SWAGGER_DESCRIPTION,
    version: process.env.SWAGGER_VERSION,
    path: process.env.SWAGGER_PATH,
  },
  security: {
    expiresIn: process.env.SECURITY_EXPIRES_IN,
    refreshIn: process.env.SECURITY_REFRESH_IN,
    bcryptSaltOrRound: process.env.SECURITY_BCRYPT_ROUNDS,
  },
});

const config: Config = {
  nest: {
    port: parsed.nest.port,
  },
  cors: {
    enabled: parsed.cors.enabled,
    allowedOrigins: parsed.cors.allowedOrigins,
  },
  swagger: {
    enabled: parsed.swagger.enabled,
    title: parsed.swagger.title,
    description: parsed.swagger.description,
    version: parsed.swagger.version,
    path: parsed.swagger.path,
  },
  security: {
    expiresIn: parsed.security.expiresIn,
    refreshIn: parsed.security.refreshIn,
    bcryptSaltOrRound: parsed.security.bcryptSaltOrRound,
  },
};

export default (): Config => config;
