import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import {
  SignInByAppIdRequest,
  SignInByAppIdResponse,
  SignInWithPasswordByAppIdRequest,
  SignInWithPasswordByAppIdResponse,
} from './app.pb';
import {
  UpdateTelegramAppByIdInputDto,
  UpdateTelegramAppByIdOutputDto,
} from './dtos';
import { logger } from './app.logger';
import {
  TelegramAppDatabaseProvider,
  TelegramAppClientProvider,
  TelegramAppClientAuthProvider,
} from './providers';
import {} from './providers/auth.provider';

@Injectable()
export class TelegramAppService {
  private readonly logger: LoggerService = logger;
  constructor(
    public readonly auth: TelegramAppClientAuthProvider,
    public readonly client: TelegramAppClientProvider,
    private readonly database: TelegramAppDatabaseProvider,
  ) {}

  async signInByAppId(
    request: SignInByAppIdRequest,
  ): Promise<SignInByAppIdResponse> {
    return {};
  }

  async signInWithPasswordByAppId(
    request: SignInWithPasswordByAppIdRequest,
  ): Promise<SignInWithPasswordByAppIdResponse> {
    return {};
  }

  async updateTelegramAppById(
    input: UpdateTelegramAppByIdInputDto,
  ): Promise<UpdateTelegramAppByIdOutputDto> {
    const { id, sessionString, password } = input;
    const output = await this.database.updateTelegramAppById(input);
    if (output) {
      return { ...output };
    }
    return { id };
  }
}
