export function initPostHog(): void {
  if (typeof window === "undefined") return;

  import("posthog-js").then((posthog) => {
    posthog.init(process.env.PUBLIC_POSTHOG_API_KEY ?? "", {
      api_host: process.env.PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
      autocapture: true,
      capture_pageview: true,
    });
  });
}
