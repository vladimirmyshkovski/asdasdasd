import type { PostHog } from "posthog-js/dist/module.slim";

let client: PostHog | null = null;

/** Sends an event only when analytics was actually initialized. */
export function captureEvent(
  name: string,
  properties?: Record<string, unknown>,
): void {
  client?.capture(name, properties);
}

export async function initPostHog(): Promise<void> {
  if (typeof window === "undefined" || client) return;

  const key = import.meta.env.PUBLIC_POSTHOG_API_KEY;
  if (!key) return;

  // Slim build: no session recording/surveys, 57 kB gzip vs 137 kB.
  const { default: posthog } = await import("posthog-js/dist/module.slim");
  posthog.init(key, {
    api_host: import.meta.env.PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
    // This is an authenticated dashboard: autocapture would collect user text.
    autocapture: false,
    capture_pageview: true,
  });
  client = posthog;
}
