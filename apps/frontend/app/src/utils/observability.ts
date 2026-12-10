import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from "web-vitals";
import { captureEvent } from "./posthog";

const reported = new Set<string>();

function reportError(kind: string, detail: unknown): void {
  const message =
    detail instanceof Error
      ? `${detail.name}: ${detail.message}`
      : String(detail);
  const key = `${kind}:${message}`.slice(0, 200);
  if (reported.has(key)) return;
  reported.add(key);

  captureEvent("client_error", {
    kind,
    message: message.slice(0, 300),
    path: window.location.pathname,
  });
}

function reportMetric(metric: Metric): void {
  captureEvent("web_vital", {
    metric: metric.name,
    value: Math.round(metric.value),
    rating: metric.rating,
  });
}

export function initObservability(): void {
  if (typeof window === "undefined") return;

  onCLS(reportMetric);
  onFCP(reportMetric);
  onINP(reportMetric);
  onLCP(reportMetric);
  onTTFB(reportMetric);

  window.addEventListener("error", (event) =>
    reportError("error", event.error ?? event.message),
  );
  window.addEventListener("unhandledrejection", (event) =>
    reportError("unhandledrejection", event.reason),
  );
}
