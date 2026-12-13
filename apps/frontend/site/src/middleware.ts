import { defineMiddleware } from "astro:middleware";

const posthogHost =
  import.meta.env.PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";
// The Sentry SDK is only bundled when a DSN is set; allow its ingest origin.
const sentryDsn = import.meta.env.PUBLIC_SENTRY_DSN;
const connectSources = [
  "'self'",
  posthogHost,
  "https://us-assets.i.posthog.com",
  ...(sentryDsn ? [new URL(sentryDsn).origin] : []),
];

// script-src keeps 'unsafe-inline' because ViewTransitions ships inline
// bootstrap code; a nonce-based CSP needs Astro CSP support (T3).
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src ${connectSources.join(" ")}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  const headers = response.headers;
  headers.set("Content-Security-Policy", contentSecurityPolicy);
  headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains",
  );
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()",
  );
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  return response;
});
