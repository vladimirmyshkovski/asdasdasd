import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { getLogger } from '@kvads/common-module';
import { parseGRPCResponse } from '../../common/helpers';
import {
  API_KEY_SERVICE_NAME,
  ApiKeyServiceClient,
  ApiKeyServiceErrorCode,
} from '@proto/auth/apikey.pb';
import { getApikeyServiceError } from './apikey.helper';

@Injectable()
export class ApikeyService implements OnModuleInit {
  private apikeyService: ApiKeyServiceClient;
  private readonly logger = getLogger('ApikeyService');

  constructor(
    @Inject(API_KEY_SERVICE_NAME) private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.apikeyService =
      this.client.getService<ApiKeyServiceClient>(API_KEY_SERVICE_NAME);
  }

  async createKey(
    name: string,
    organizationId: string,
    accountId: string,
  ): Promise<{
    id: string;
    name: string;
    plaintextKey: string;
    keyPrefix: string;
    organizationId: string;
    isActive: boolean;
    createdAt: number;
  }> {
    try {
      const response = this.apikeyService.createApiKey({
        name,
        organizationId,
        accountId,
      });
      const result = await parseGRPCResponse(response);
      if (result.success) {
        return {
          id: result.success.id,
          name: result.success.name,
          plaintextKey: result.success.plaintextKey,
          keyPrefix: result.success.keyPrefix,
          organizationId: result.success.organizationId,
          isActive: result.success.isActive,
          createdAt: Number(result.success.createdAt),
        };
      } else if (result.error) {
        throw getApikeyServiceError(result.error);
      }
      throw getApikeyServiceError({
        code: ApiKeyServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in createKey', error);
      throw error;
    }
  }

  async listKeys(organizationId: string): Promise<
    Array<{
      id: string;
      name: string;
      keyPrefix: string;
      organizationId: string;
      isActive: boolean;
      createdAt: number;
    }>
  > {
    try {
      const response = this.apikeyService.listApiKeys({ organizationId });
      const result = await parseGRPCResponse(response);
      if (result.success) {
        return (result.success.keys ?? []).map((k) => ({
          id: k.id,
          name: k.name,
          keyPrefix: k.keyPrefix,
          organizationId,
          isActive: k.isActive,
          createdAt: Number(k.createdAt),
        }));
      } else if (result.error) {
        throw getApikeyServiceError(result.error);
      }
      throw getApikeyServiceError({
        code: ApiKeyServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in listKeys', error);
      throw error;
    }
  }

  async revokeKey(id: string, organizationId: string): Promise<{ id: string }> {
    try {
      const response = this.apikeyService.revokeApiKey({
        id,
        organizationId,
      });
      const result = await parseGRPCResponse(response);
      if (result.success) {
        return { id: result.success.id };
      } else if (result.error) {
        throw getApikeyServiceError(result.error);
      }
      throw getApikeyServiceError({
        code: ApiKeyServiceErrorCode.UNRECOGNIZED,
      });
    } catch (error) {
      this.logger.error('Error in revokeKey', error);
      throw error;
    }
  }

  async validateKey(plaintextKey: string): Promise<{
    organizationId: string;
    accountId: string;
    keyId: string;
  } | null> {
    try {
      const response = this.apikeyService.validateApiKey({ plaintextKey });
      const result = await parseGRPCResponse(response);
      if (result.success) {
        return {
          organizationId: result.success.organizationId,
          accountId: result.success.accountId,
          keyId: result.success.keyId,
        };
      }
      return null;
    } catch (error) {
      this.logger.error('Error in validateKey', error);
      return null;
    }
  }
}
