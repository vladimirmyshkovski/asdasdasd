import {
  BadGatewayException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt.guard';
import { JwtUser } from '../decorators/jwt.decorator';
import { ApikeyGrpcService } from './apikey.client';
import { ApiKeyServiceErrorCode } from '@proto/auth/apikey.pb';

export interface CreateApiKeyRequestBody {
  name: string;
  organizationId: string;
}

export interface RevokeApiKeyRequestBody {
  organizationId: string;
}

export interface ApiKeyResponse {
  id: string;
  name: string;
  plaintextKey?: string;
  keyPrefix: string;
  organizationId: string;
  isActive: boolean;
  createdAt: number;
}

export interface ListApiKeysResponse {
  keys: ApiKeyResponse[];
}

@UseGuards(JwtAuthGuard)
@Controller('api-keys')
@ApiTags('api-keys')
export class ApikeyRestController {
  constructor(private readonly apikeyGrpcService: ApikeyGrpcService) {}

  @Post()
  @HttpCode(201)
  @ApiCreatedResponse({
    description: 'Create API key (returns plaintext ONCE)',
  })
  async createKey(
    @JwtUser() user: { token: string; account: string },
    @Body() body: CreateApiKeyRequestBody,
  ): Promise<{ success: ApiKeyResponse }> {
    try {
      const result = await this.apikeyGrpcService.createKey(
        body.name,
        body.organizationId,
        user.account,
      );
      return {
        success: {
          id: result.id,
          name: result.name,
          plaintextKey: result.plaintextKey,
          keyPrefix: result.keyPrefix,
          organizationId: result.organizationId,
          isActive: result.isActive,
          createdAt: result.createdAt,
        },
      };
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new BadGatewayException(
        err instanceof Error ? err.message : 'CreateApiKey failed',
      );
    }
  }

  @Get()
  @ApiOkResponse({
    description: 'List API keys for organization (no plaintext)',
  })
  async listKeys(
    @Query('organizationId') organizationId: string,
  ): Promise<ListApiKeysResponse> {
    try {
      const keys = await this.apikeyGrpcService.listKeys(organizationId);
      return {
        keys: keys.map((k) => ({
          id: k.id,
          name: k.name,
          keyPrefix: k.keyPrefix,
          organizationId,
          isActive: k.isActive,
          createdAt: k.createdAt,
        })),
      };
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new BadGatewayException(
        err instanceof Error ? err.message : 'ListApiKeys failed',
      );
    }
  }

  @Post(':id/revoke')
  @HttpCode(200)
  @ApiOkResponse({
    description: 'Revoke API key (soft delete via is_active = false)',
  })
  async revokeKey(
    @Param('id') id: string,
    @Body() body: RevokeApiKeyRequestBody,
  ): Promise<{ success: { id: string } }> {
    try {
      const result = await this.apikeyGrpcService.revokeKey(
        id,
        body.organizationId,
      );
      return { success: result };
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new BadGatewayException(
        err instanceof Error ? err.message : 'RevokeApiKey failed',
      );
    }
  }
}

// Suppress unused import warning - imported for side-effect (type re-export)
export type { ApiKeyServiceErrorCode };
