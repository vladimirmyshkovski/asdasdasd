import { randomBytes, createHash } from "node:crypto";
import type { MiddlewareHandler } from "astro";

/*
There is currently no way to get a `.astro` route to just return the HTML
without the CSS and JS. This is a workaround to remove the CSS and JS from
the HTML response of HTMX fragment routes.

The premise here is that HTMX fragments won't required additional styles because
the Tailwind for the entire experience is alreay precomputed. And second that it will
not require additional JS because ... HTMX.
*/
const AUTH_PATHS: string[] = ["/auth/signin", "/auth/signup", "/auth/callback"];
const PUBLIC_PATHS: string[] = [
  "/robots.txt",
  "/favicon.svg",
  "/apple-touch-icon.png",
];
// Static assets must stay reachable without a session, otherwise the sign-in
// page loads without CSS or JS.
const PUBLIC_PREFIXES: string[] = ["/_astro/"];
const LAST_SEEN_COOKIE = "kvads-last-seen";
const SESSION_IDLE_MS = 30 * 60 * 1000;
const SESSION_MAX_AGE_S = 8 * 60 * 60;
const PKCE_MAX_AGE_S = 10 * 60;
const AUTH_BASE_URL =
  process.env.GEL_AUTH_BASE_URL ?? import.meta.env.GEL_AUTH_BASE_URL;
const POSTHOG_HOST =
  import.meta.env.PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

// The app loads Quill/HTMX from CDNs and renders CMS HTML, so the policy has to
// allow those origins plus inline bootstrap. Tightening this needs bundling the
// editors locally (T3).
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://unpkg.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://unpkg.com https://cdn.jsdelivr.net",
  "img-src 'self' data: https: http://127.0.0.1:9000",
  "font-src 'self' data:",
  `connect-src 'self' https: http://127.0.0.1:9000 ${POSTHOG_HOST} https://us-assets.i.posthog.com`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

function withSecurityHeaders(response: Response): Response {
  const headers = response.headers;
  headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY);
  headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains",
  );
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()",
  );
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  return response;
}

const generatePKCE = () => {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
};

export const onRequest: MiddlewareHandler = async (context, next) => {
  const pathname = context.url.pathname;
  const isPublic =
    PUBLIC_PATHS.includes(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    AUTH_PATHS.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    );

  if (!isPublic) {
    const token = context.cookies.get(`edgedb-auth-token`)?.value;
    const lastSeen = Number(
      context.cookies.get(LAST_SEEN_COOKIE)?.value ?? 0,
    );
    const idleExpired =
      lastSeen > 0 && Date.now() - lastSeen > SESSION_IDLE_MS;

    if (!token || idleExpired) {
      context.cookies.delete(`edgedb-auth-token`, { path: "/" });
      context.cookies.delete(LAST_SEEN_COOKIE, { path: "/" });

      if (!AUTH_BASE_URL) {
        // Misconfigured deployment: fail closed to the local sign-in page
        // instead of throwing on an invalid URL.
        return withSecurityHeaders(context.redirect("/auth/signin"));
      }

      const { verifier, challenge } = generatePKCE();
      const redirectUrl = new URL(`ui/signin`, AUTH_BASE_URL);
      redirectUrl.searchParams.set("challenge", challenge);

      context.cookies.set(`edgedb-pkce-verifier`, verifier, {
        path: "/",
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: PKCE_MAX_AGE_S,
      });
      return withSecurityHeaders(
        new Response(null, {
          status: 302,
          headers: {
            Location: redirectUrl.href,
          },
        }),
      );
    }

    context.cookies.set(LAST_SEEN_COOKIE, String(Date.now()), {
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: SESSION_MAX_AGE_S,
    });
  }

  return withSecurityHeaders(await next());
};
