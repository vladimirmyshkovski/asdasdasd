import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ApikeyGrpcService } from '../apikey/apikey.client';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    private readonly apikeyGrpcService: ApikeyGrpcService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = this.extractApiKeyFromHeader(request);
    if (!apiKey) {
      throw new UnauthorizedException();
    }

    try {
      const result = await this.apikeyGrpcService.validateKey(apiKey);
      if (!result) {
        throw new UnauthorizedException();
      }

      request['user'] = {
        organizationId: result.organizationId,
        accountId: result.accountId,
        keyId: result.keyId,
      };

      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }

  private extractApiKeyFromHeader(request: Request): string | undefined {
    const apiKey = request.headers['x-api-key'];
    if (Array.isArray(apiKey)) {
      return apiKey[0]?.trim();
    }
    return apiKey?.trim();
  }
}
