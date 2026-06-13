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
