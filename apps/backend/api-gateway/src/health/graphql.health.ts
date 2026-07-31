import { Injectable } from '@nestjs/common';
import {
  HealthCheckError,
  HealthIndicator,
  HealthIndicatorResult,
} from '@nestjs/terminus';

const API_GATEWAY_PORT = Number.parseInt(process.env.PORT ?? '', 10) || 4000;
const INTROSPECTION_QUERY = '{"query":"{ __typename }"}';

/**
 * Reports whether the Apollo GraphQL endpoint at `/graphql` is responding
 * to introspection queries. Distinct from the gRPC backend indicators
 * because Apollo sits in front of the entire resolver graph — if Apollo
 * itself is wedged (resolver loop, schema compile failure, schema stuck
 * on autoSchemaFile rebuild), the gRPC backends can be perfectly
 * reachable yet `/graphql` returns nothing.
 *
 * Uses a tiny `{ __typename }` query — no auth required, no data fetch,
 * no permission check. Skipped when the api-gateway HTTP port cannot be
 * derived (env not set and default unusable) so test infra with a
 * non-default port can opt out via `GRAPHQL_HEALTHCHECK_ENABLED=false`.
 */
@Injectable()
export class GraphqlHealthIndicator extends HealthIndicator {
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const enabled = process.env.GRAPHQL_HEALTHCHECK_ENABLED !== 'false';
    if (!enabled) {
      return this.getStatus(key, true, {
        skipped: true,
        reason: 'GRAPHQL_HEALTHCHECK_ENABLED=false',
      });
    }

    const startedAt = Date.now();
    let reachable = false;
    let reason: string | undefined;
    try {
      const response = await fetch(
        `http://127.0.0.1:${API_GATEWAY_PORT}/graphql`,
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: INTROSPECTION_QUERY,
          // Short timeout — healthcheck must not block the L7 probe
          signal: AbortSignal.timeout(2000),
        },
      );
      reachable = response.ok;
      if (!reachable) {
        reason = `HTTP ${response.status}`;
      }
    } catch (err) {
      reason = err instanceof Error ? err.message : 'fetch failed';
    }

    const result = this.getStatus(key, reachable, {
      port: API_GATEWAY_PORT,
      latencyMs: Date.now() - startedAt,
      reason,
    });

    if (!reachable) {
      throw new HealthCheckError('graphql endpoint unreachable', result);
    }
    return result;
  }
}
