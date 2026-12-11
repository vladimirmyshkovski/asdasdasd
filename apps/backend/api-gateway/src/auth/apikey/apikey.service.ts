import {
  BadGatewayException,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

import { parseGRPCResponse } from '../../common/helpers';
import {
  API_KEY_SERVICE_NAME,
  ApiKeyServiceClient,
  ApiKeyServiceErrorCode,
} from '@proto/auth/apikey.pb';
import { getApikeyServiceError } from './apikey.helper';
import { withGrpcDeadline } from '../../common/grpc/with-grpc-deadline.helper';

@Injectable()
export class ApikeyService implements OnModuleInit {
  private apikeyService: ApiKeyServiceClient;

  constructor(
    @Inject(API_KEY_SERVICE_NAME) private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.apikeyService = withGrpcDeadline(
      this.client.getService<ApiKeyServiceClient>(API_KEY_SERVICE_NAME),
    );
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
    }
    throw (
      getApikeyServiceError(
        result.error ?? {
          code: ApiKeyServiceErrorCode.UNRECOGNIZED,
        },
      ) ?? new BadGatewayException('Unrecognized error!')
    );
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
    }
    throw (
      getApikeyServiceError(
        result.error ?? {
          code: ApiKeyServiceErrorCode.UNRECOGNIZED,
        },
      ) ?? new BadGatewayException('Unrecognized error!')
    );
  }

  async revokeKey(id: string, organizationId: string): Promise<{ id: string }> {
    const response = this.apikeyService.revokeApiKey({
      id,
      organizationId,
    });
    const result = await parseGRPCResponse(response);
    if (result.success) {
      return { id: result.success.id };
    }
    throw (
      getApikeyServiceError(
        result.error ?? {
          code: ApiKeyServiceErrorCode.UNRECOGNIZED,
        },
      ) ?? new BadGatewayException('Unrecognized error!')
    );
  }

  async validateKey(plaintextKey: string): Promise<{
    organizationId: string;
    accountId: string;
    keyId: string;
  } | null> {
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
  }
}
