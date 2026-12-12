import { Injectable, Logger } from '@nestjs/common';
import { logAndFailRpc } from '../common/rpc-error';
import { randomUUID } from 'crypto';
import { createHash, timingSafeEqual } from 'crypto';
import { AuditLogService } from '../audit-log';
import { ApikeyDatabaseProvider } from './db.provider';
import type {
  CreateApiKeyRequest,
  CreateApiKeyResponse,
  ValidateApiKeyRequest,
  ValidateApiKeyResponse,
  RevokeApiKeyRequest,
  RevokeApiKeyResponse,
  ListApiKeysRequest,
  ListApiKeysResponse,
} from '@kvads/proto/target/auth/apikey.pb';
import { ApiKeyServiceErrorCode } from '@kvads/proto/target/auth/apikey.pb';

const KEY_PREFIX = 'kvads_';

function generateApiKey(): { plaintext: string; hash: string; prefix: string } {
  const uuid = randomUUID();
  const plaintext = `${KEY_PREFIX}${uuid}`;
  const hash = createHash('sha256').update(plaintext).digest('hex');
  const prefix = plaintext.substring(0, 12);
  return { plaintext, hash, prefix };
}

function hashKey(plaintext: string): string {
  return createHash('sha256').update(plaintext).digest('hex');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    // Pad to max length to avoid timing leak
    const maxLen = Math.max(a.length, b.length);
    const bufA = Buffer.alloc(maxLen, a, 'utf-8');
    const bufB = Buffer.alloc(maxLen, b, 'utf-8');
    return timingSafeEqual(bufA, bufB) && false;
  }
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  return timingSafeEqual(bufA, bufB);
}

@Injectable()
export class ApikeyService {
  private readonly logger = new Logger(ApikeyService.name);
  constructor(
    private readonly apikeyDatabaseProvider: ApikeyDatabaseProvider,
    private readonly auditLog: AuditLogService,
  ) {}

  async create(request: CreateApiKeyRequest): Promise<CreateApiKeyResponse> {
    try {
      if (!request.name || !request.organizationId || !request.accountId) {
        return {
          error: {
            code: ApiKeyServiceErrorCode.INVALID_ARGUMENT,
            message: 'name, organizationId, and accountId are required',
          },
        };
      }

      const { plaintext, hash, prefix } = generateApiKey();

      const result = await this.apikeyDatabaseProvider.createApiKey({
        organizationId: request.organizationId,
        accountId: request.accountId,
        keyHash: hash,
        keyPrefix: prefix,
        name: request.name,
      });

      await this.auditLog.recordAction({
        actorId: request.accountId,
        action: 'ApiKeyCreate',
        resourceType: 'ApiKey',
        resourceId: result.id,
        organizationId: request.organizationId,
        metadata: { name: request.name, keyPrefix: result.keyPrefix },
      });

      return {
        success: {
          id: result.id,
          name: result.name,
          plaintextKey: plaintext,
          keyPrefix: result.keyPrefix,
          organizationId: result.organizationId,
          isActive: result.isActive,
          createdAt: result.createdAt.getTime(),
        },
      };
    } catch (error) {
      logAndFailRpc(
        this.logger,
        'create failed',
        error,
        'Failed to create API key',
      );
    }
  }

  async validate(
    request: ValidateApiKeyRequest,
  ): Promise<ValidateApiKeyResponse> {
    try {
      if (!request.plaintextKey) {
        return {
          error: {
            code: ApiKeyServiceErrorCode.INVALID_ARGUMENT,
            message: 'plaintextKey is required',
          },
        };
      }

      const inputHash = hashKey(request.plaintextKey);
      const result = await this.apikeyDatabaseProvider.validateApiKey({
        keyHash: inputHash,
      });

      if (!result) {
        return {
          error: {
            code: ApiKeyServiceErrorCode.NOT_FOUND,
            message: 'API key not found',
          },
        };
      }

      if (!result.isActive) {
        return {
          error: {
            code: ApiKeyServiceErrorCode.UNAUTHORIZED,
            message: 'API key is revoked',
          },
        };
      }

      // Constant-time comparison of hashes
      if (!constantTimeEqual(inputHash, result.keyHash)) {
        return {
          error: {
            code: ApiKeyServiceErrorCode.UNAUTHORIZED,
            message: 'API key is invalid',
          },
        };
      }

      return {
        success: {
          organizationId: result.organizationId,
          accountId: result.accountId,
          keyId: result.id,
        },
      };
    } catch (error) {
      logAndFailRpc(
        this.logger,
        'validate failed',
        error,
        'Failed to validate API key',
      );
    }
  }

  async revoke(request: RevokeApiKeyRequest): Promise<RevokeApiKeyResponse> {
    try {
      if (!request.id || !request.organizationId) {
        return {
          error: {
            code: ApiKeyServiceErrorCode.INVALID_ARGUMENT,
            message: 'id and organizationId are required',
          },
        };
      }

      const result = await this.apikeyDatabaseProvider.revokeApiKey({
        id: request.id,
        organizationId: request.organizationId,
      });

      if (!result) {
        return {
          error: {
            code: ApiKeyServiceErrorCode.NOT_FOUND,
            message: 'API key not found',
          },
        };
      }

      await this.auditLog.recordAction({
        action: 'ApiKeyRevoke',
        resourceType: 'ApiKey',
        resourceId: result.id,
        organizationId: request.organizationId,
      });

      return {
        success: {
          id: result.id,
        },
      };
    } catch (error) {
      logAndFailRpc(
        this.logger,
        'revoke failed',
        error,
        'Failed to revoke API key',
      );
    }
  }

  async list(request: ListApiKeysRequest): Promise<ListApiKeysResponse> {
    try {
      if (!request.organizationId) {
        return {
          error: {
            code: ApiKeyServiceErrorCode.INVALID_ARGUMENT,
            message: 'organizationId is required',
          },
        };
      }

      const keys = await this.apikeyDatabaseProvider.listApiKeys({
        organizationId: request.organizationId,
      });

      return {
        success: {
          keys: keys.map((key) => ({
            id: key.id,
            name: key.name,
            keyPrefix: key.keyPrefix,
            isActive: key.isActive,
            createdAt: key.createdAt.getTime(),
          })),
        },
      };
    } catch (error) {
      logAndFailRpc(
        this.logger,
        'list failed',
        error,
        'Failed to list API keys',
      );
    }
  }
}
