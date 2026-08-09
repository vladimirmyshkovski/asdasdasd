import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createIdempotencyKey,
  getIdempotencyKey,
} from '@edgeql/queries';

/**
 * IdempotencyDatabaseProvider — uses pre-compiled edgeql queries.
 * Note: dbqueries use camelCase parameters (per AGENT_IMPLEMENTATION_GUIDE
 * Layer 2 convention) — unlike the older snake_case queries in other
 * domains (ledger, wallet, etc.) that predate the convention.
 */
@Injectable()
export class IdempotencyDatabaseProvider {
  private readonly client;

  constructor(private readonly gel: GelService) {
    this.client = this.gel.client;
  }

  async findActiveKey(organizationId: string, key: string) {
    const result = await getIdempotencyKey(this.client, {
      organizationId,
      key,
    });
    return result[0] ?? null;
  }

  async storeKey(input: {
    organizationId: string;
    key: string;
    responseJson: string;
    expiresAt: Date;
  }) {
    return createIdempotencyKey(this.client, {
      organizationId: input.organizationId,
      key: input.key,
      responseJson: input.responseJson,
      expiresAt: input.expiresAt,
    });
  }
}
