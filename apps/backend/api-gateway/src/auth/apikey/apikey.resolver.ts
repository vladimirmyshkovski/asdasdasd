import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

import { getLogger } from '@kvads/common-module';
import { GqlAuthGuard } from '../guards';
import { assertPermission } from '../guards/assert-permission.helper';
import { GqlUser } from '../decorators';
import { OrganizationService } from '../organization/organization.service';
import { ApikeyService } from './apikey.service';
import { ApiKeyModel } from './models/apikey.model';
import { CreateApiKeyInput } from './dto/create-api-key.input';

@Resolver(() => ApiKeyModel)
@UseGuards(GqlAuthGuard)
export class ApikeyResolver {
  private readonly logger = getLogger('ApikeyResolver');

  constructor(
    private readonly apikeyService: ApikeyService,
    private readonly organizationService: OrganizationService,
  ) {}

  @Mutation(() => ApiKeyModel)
  async createApiKey(
    @GqlUser() user: { token: string; account: string },
    @Args('input') input: CreateApiKeyInput,
  ): Promise<ApiKeyModel> {
    this.logger.log('createApiKey', {
      account: user.account,
      organizationId: input.organizationId,
    });
    try {
      await assertPermission(
        this.organizationService,
        user.account,
        input.organizationId,
        'OrgChangeRoles',
      );
      const result = await this.apikeyService.createKey(
        input.name,
        input.organizationId,
        user.account,
      );
      return {
        id: result.id,
        name: result.name,
        key: result.plaintextKey,
        keyPrefix: result.keyPrefix,
        organizationId: result.organizationId,
        isActive: result.isActive,
        createdAt: new Date(result.createdAt),
      };
    } catch (error) {
      this.logger.error('Error in createApiKey', error);
      throw new GraphQLError(
        error instanceof Error ? error.message : 'Failed to create API key',
      );
    }
  }

  @Query(() => [ApiKeyModel])
  async listApiKeys(
    @GqlUser() user: { token: string; account: string },
    @Args('organizationId') organizationId: string,
  ): Promise<ApiKeyModel[]> {
    this.logger.log('listApiKeys', { organizationId });
    try {
      await assertPermission(
        this.organizationService,
        user.account,
        organizationId,
        'OrgChangeRoles',
      );
      const keys = await this.apikeyService.listKeys(organizationId);
      return keys.map((k) => ({
        id: k.id,
        name: k.name,
        keyPrefix: k.keyPrefix,
        organizationId: k.organizationId,
        isActive: k.isActive,
        createdAt: new Date(k.createdAt),
      }));
    } catch (error) {
      this.logger.error('Error in listApiKeys', error);
      throw new GraphQLError(
        error instanceof Error ? error.message : 'Failed to list API keys',
      );
    }
  }

  @Mutation(() => Boolean)
  async revokeApiKey(
    @GqlUser() user: { token: string; account: string },
    @Args('id') id: string,
    @Args('organizationId') organizationId: string,
  ): Promise<boolean> {
    this.logger.log('revokeApiKey', { id, organizationId });
    try {
      await assertPermission(
        this.organizationService,
        user.account,
        organizationId,
        'OrgChangeRoles',
      );
      const result = await this.apikeyService.revokeKey(id, organizationId);
      return !!result.id;
    } catch (error) {
      this.logger.error('Error in revokeApiKey', error);
      throw new GraphQLError(
        error instanceof Error ? error.message : 'Failed to revoke API key',
      );
    }
  }
}
