import { Controller } from '@nestjs/common';
import { ApikeyService } from './apikey.service';
import type {
  CreateApiKeyRequest,
  CreateApiKeyResponse,
  ValidateApiKeyRequest,
  ValidateApiKeyResponse,
  RevokeApiKeyRequest,
  RevokeApiKeyResponse,
  ListApiKeysRequest,
  ListApiKeysResponse,
} from '@kvads/proto/src/target/auth/apikey.pb';
import { ApiKeyServiceControllerMethods } from '@kvads/proto/src/target/auth/apikey.pb';

@Controller()
@ApiKeyServiceControllerMethods()
export class ApikeyController {
  constructor(private readonly apikeyService: ApikeyService) {}

  async createApiKey(
    request: CreateApiKeyRequest,
  ): Promise<CreateApiKeyResponse> {
    return this.apikeyService.create(request);
  }

  async validateApiKey(
    request: ValidateApiKeyRequest,
  ): Promise<ValidateApiKeyResponse> {
    return this.apikeyService.validate(request);
  }

  async revokeApiKey(
    request: RevokeApiKeyRequest,
  ): Promise<RevokeApiKeyResponse> {
    return this.apikeyService.revoke(request);
  }

  async listApiKeys(request: ListApiKeysRequest): Promise<ListApiKeysResponse> {
    return this.apikeyService.list(request);
  }
}
