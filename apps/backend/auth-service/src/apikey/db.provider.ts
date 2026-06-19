import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import type {
  CreateApiKeyReturns,
  ValidateApiKeyReturns,
  RevokeApiKeyReturns,
  ListApiKeysReturns,
} from '@edgeql/queries';
import {
  createApiKey,
  validateApiKey,
  revokeApiKey,
  listApiKeys,
} from '@edgeql/queries';

@Injectable()
export class ApikeyDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createApiKey(request: {
    organization_id: string;
    account_id: string;
    key_hash: string;
    key_prefix: string;
    name: string;
  }): Promise<CreateApiKeyReturns> {
    return createApiKey(this.$gel.client, {
      organization_id: request.organization_id,
      account_id: request.account_id,
      key_hash: request.key_hash,
      key_prefix: request.key_prefix,
      name: request.name,
    });
  }

  async validateApiKey(request: {
    key_hash: string;
  }): Promise<ValidateApiKeyReturns> {
    return validateApiKey(this.$gel.client, request);
  }

  async revokeApiKey(request: {
    id: string;
    organization_id: string;
  }): Promise<RevokeApiKeyReturns> {
    return revokeApiKey(this.$gel.client, request);
  }

  async listApiKeys(request: {
    organization_id: string;
  }): Promise<ListApiKeysReturns> {
    return listApiKeys(this.$gel.client, request);
  }
}
