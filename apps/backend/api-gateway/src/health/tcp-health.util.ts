import { createConnection } from 'net';

/**
 * Shared TCP-probe helpers for gRPC backend health indicators.
 *
 * All api-gateway backend services are gRPC-only (no HTTP debug endpoints),
 * so a successful TCP handshake on the gRPC port is the cheapest, strongest
 * reachability signal we can get from the api-gateway tier. Failures surface
 * as 503 from `/health` so the L7 load balancer can route around dead
 * backends.
 *
 * Mirrors the env-var convention established in PR #104
 * (`<SERVICE>_SERVICE_URL` per service).
 *
 * **Skip-when-unset semantics**: if the env var is not set, the indicator
 * returns `reachable: true` with `skipped: true`. This lets test infra
 * (which only configures auth + cms) and local dev (no env vars) bypass
 * checks for backends that aren't part of the current deployment. In
 * production, all 5 env vars are set and all 5 are checked.
 */

export const TCP_CONNECT_TIMEOUT_MS = 2000;

export interface ParsedServiceUrl {
  host: string;
  port: number;
}

export interface TcpHealthCheckResult {
  reachable: boolean;
  skipped: boolean;
  reason?: string;
  host: string;
  port: number;
  timeoutMs: number;
}

export function parseUrl(url: string): ParsedServiceUrl {
  const [host, portRaw] = url.split(':');
  const port = Number.parseInt(portRaw ?? '', 10);
  return {
    host: host || 'localhost',
    port: Number.isFinite(port) && port > 0 ? port : NaN,
  };
}

export function tryConnect(
  host: string,
  port: number,
  timeoutMs: number = TCP_CONNECT_TIMEOUT_MS,
): Promise<boolean> {
  return new Promise((resolve) => {
    if (!Number.isFinite(port) || port <= 0) {
      resolve(false);
      return;
    }
    const socket = createConnection({ host, port });
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
    socket.once('timeout', () => finish(false));
  });
}

/**
 * Run a TCP reachability check. If `url` is undefined/empty, returns
 * `skipped: true` (treated as "up" for L7 routing). Otherwise opens a
 * TCP socket to the parsed host:port and reports reachability.
 */
export async function tcpHealthCheck(
  url: string | undefined,
): Promise<TcpHealthCheckResult> {
  if (!url) {
    return {
      reachable: true,
      skipped: true,
      reason: 'SERVICE_URL env var not configured',
      host: 'unset',
      port: 0,
      timeoutMs: 0,
    };
  }

  const { host, port } = parseUrl(url);
  if (!Number.isFinite(port) || port <= 0) {
    return {
      reachable: true,
      skipped: true,
      reason: `Invalid port in ${url}`,
      host,
      port: 0,
      timeoutMs: 0,
    };
  }

  const reachable = await tryConnect(host, port, TCP_CONNECT_TIMEOUT_MS);
  return {
    reachable,
    skipped: false,
    host,
    port,
    timeoutMs: TCP_CONNECT_TIMEOUT_MS,
  };
}
