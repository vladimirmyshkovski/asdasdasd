import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '@auth/guards/jwt.guard';
import { JwtUser } from '@auth/decorators/jwt.decorator';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { ApikeyService } from './apikey.service';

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
  constructor(private readonly apikeyService: ApikeyService) {}

  @Post()
  @HttpCode(201)
  @ApiCreatedResponse({
    description: 'Create API key (returns plaintext ONCE)',
  })
  async createKey(
    @JwtUser() user: JwtUserPayload,
    @Body() body: CreateApiKeyRequestBody,
  ): Promise<{ success: ApiKeyResponse }> {
    const result = await this.apikeyService.createKey(
      body.name,
      body.organizationId,
      user.account,
    );
    return { success: result };
  }

  @Get()
  @ApiOkResponse({
    description: 'List API keys for organization (no plaintext)',
  })
  async listKeys(
    @Query('organizationId') organizationId: string,
  ): Promise<ListApiKeysResponse> {
    const keys = await this.apikeyService.listKeys(organizationId);
    return { keys };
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
    const result = await this.apikeyService.revokeKey(id, body.organizationId);
    return { success: result };
  }
}
