import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  API_KEY_SERVICE_NAME,
  type ApiKeyServiceController,
} from '@proto/auth/apikey.pb';
import { parseGRPCResponse } from '../../common/helpers';
import { withGrpcDeadline } from '../../common/grpc/with-grpc-deadline.helper';

@Injectable()
export class ApikeyGrpcService implements OnModuleInit {
  private apikeyService: ApiKeyServiceController;

  constructor(
    @Inject(API_KEY_SERVICE_NAME)
    private apikeyGrpcClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.apikeyService = withGrpcDeadline(
      this.apikeyGrpcClient.getService<ApiKeyServiceController>(
        API_KEY_SERVICE_NAME,
      ),
    );
  }

  async validateKey(plaintextKey: string): Promise<{
    organizationId: string;
    accountId: string;
    keyId: string;
  } | null> {
    const response = await parseGRPCResponse(
      this.apikeyService.validateApiKey({ plaintextKey }),
    );

    if (response.error) {
      return null;
    }

    return {
      organizationId: response.success!.organizationId,
      accountId: response.success!.accountId,
      keyId: response.success!.keyId,
    };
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
    const response = await parseGRPCResponse(
      this.apikeyService.createApiKey({ name, organizationId, accountId }),
    );

    if (response.error) {
      throw new Error(response.error.message ?? 'CreateApiKey failed');
    }

    return {
      id: response.success!.id,
      name: response.success!.name,
      plaintextKey: response.success!.plaintextKey,
      keyPrefix: response.success!.keyPrefix,
      organizationId: response.success!.organizationId,
      isActive: response.success!.isActive,
      createdAt: Number(response.success!.createdAt),
    };
  }

  async listKeys(organizationId: string): Promise<
    Array<{
      id: string;
      name: string;
      keyPrefix: string;
      isActive: boolean;
      createdAt: number;
    }>
  > {
    const response = await parseGRPCResponse(
      this.apikeyService.listApiKeys({ organizationId }),
    );

    if (response.error) {
      throw new Error(response.error.message ?? 'ListApiKeys failed');
    }

    return (response.success!.keys ?? []).map((k) => ({
      id: k.id,
      name: k.name,
      keyPrefix: k.keyPrefix,
      isActive: k.isActive,
      createdAt: Number(k.createdAt),
    }));
  }

  async revokeKey(id: string, organizationId: string): Promise<{ id: string }> {
    const response = await parseGRPCResponse(
      this.apikeyService.revokeApiKey({ id, organizationId }),
    );

    if (response.error) {
      throw new Error(response.error.message ?? 'RevokeApiKey failed');
    }

    return { id: response.success!.id };
  }
}
