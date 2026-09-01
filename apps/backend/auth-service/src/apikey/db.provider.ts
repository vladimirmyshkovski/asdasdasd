import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import type {
  CreateApiKeyReturns,
  ValidateApiKeyReturns,
  RevokeApiKeyReturns,
  ListApiKeysReturns,
} from '../../edgeql/queries';
import {
  createApiKey,
  validateApiKey,
  revokeApiKey,
  listApiKeys,
} from '../../edgeql/queries';

@Injectable()
export class ApikeyDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createApiKey(request: {
    organizationId: string;
    accountId: string;
    keyHash: string;
    keyPrefix: string;
    name: string;
  }): Promise<CreateApiKeyReturns> {
    return createApiKey(this.$gel.client, {
      organizationId: request.organizationId,
      accountId: request.accountId,
      keyHash: request.keyHash,
      keyPrefix: request.keyPrefix,
      name: request.name,
    });
  }

  async validateApiKey(request: {
    keyHash: string;
  }): Promise<ValidateApiKeyReturns> {
    return validateApiKey(this.$gel.client, request);
  }

  async revokeApiKey(request: {
    id: string;
    organizationId: string;
  }): Promise<RevokeApiKeyReturns> {
    return revokeApiKey(this.$gel.client, request);
  }

  async listApiKeys(request: {
    organizationId: string;
  }): Promise<ListApiKeysReturns> {
    return listApiKeys(this.$gel.client, request);
  }
}
