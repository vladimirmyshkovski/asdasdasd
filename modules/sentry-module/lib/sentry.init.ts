import * as Sentry from "@sentry/nestjs";
import { SentryModuleOptions } from "./sentry.interfaces";

export function initSentry(options: SentryModuleOptions): void {
  Sentry.init({
    dsn: options.dsn,
    environment: options.environment ?? process.env.NODE_ENV ?? "development",
    tracesSampleRate: options.tracesSampleRate ?? 0.1,
    release: process.env.npm_package_version ?? "0.0.0",
  });
}

/**
 * Capture an unexpected exception with optional searchable tags. Safe to call
 * when Sentry was not initialized (the SDK is a no-op without a DSN).
 */
export function captureException(
  error: unknown,
  tags?: Record<string, string>,
): void {
  Sentry.withScope((scope) => {
    if (tags) {
      for (const [key, value] of Object.entries(tags)) {
        scope.setTag(key, value);
      }
    }
    Sentry.captureException(error);
  });
}
