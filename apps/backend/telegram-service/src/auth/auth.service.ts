import { Queue } from 'bull';
import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './auth.logger';
import {
  SendCodeByAppIdRequestDto,
  SendCodeByAppIdResponseDto,
  VerifyCodeByAppIdRequestDto,
  VerifyCodeByAppIdResponseDto,
} from './dto';
import { TelegramAppDatabaseProvider } from '../app';
import { InjectQueue } from '@nestjs/bull';
import {
  SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode,
  VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode,
} from '@kvads/proto/target/telegram/auth.pb';

@Injectable()
export class TelegramAuthService {
  private readonly logger: LoggerService = logger;

  constructor(
    @InjectQueue('telegram:auth') private authQueue: Queue,
    private readonly appDatabase: TelegramAppDatabaseProvider,
  ) {}

  async sendCodeByAppId(
    input: SendCodeByAppIdRequestDto,
  ): Promise<SendCodeByAppIdResponseDto> {
    try {
      const { id, organizationId } = input;
      const app = await this.appDatabase.getTelegramAppById({
        id,
        organizationId,
      });
      if (!app) {
        return {
          error: {
            message: '',
            code: SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode.APP_DOES_NOT_EXIST,
          },
        };
      }

      await this.authQueue.add('sendCode', {
        id: input.id,
        ...app,
      });
      return { success: { sent: true } };
    } catch (error) {
      return {
        error: {
          message: '',
          code: SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode.UNRECOGNIZED,
        },
      };
      //return { sent: false };
    }
  }

  async verifyCodeByAppId(
    input: VerifyCodeByAppIdRequestDto,
  ): Promise<VerifyCodeByAppIdResponseDto> {
    try {
      const { id, code, organizationId } = input;
      const app = await this.appDatabase.getTelegramAppById({
        id,
        organizationId,
      });
      if (!app) {
        //return { success: { verified: false } };
        return {
          error: {
            message: '',
            code: VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode.APP_DOES_NOT_EXIST,
          },
        };
      }
      await this.authQueue.add('verifyCode', {
        id,
        code,
        organizationId,
      });
      return { success: { verified: true } };
    } catch (error) {
      return {
        error: {
          message: error.message,
          code: VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode.UNRECOGNIZED,
        },
      };
    }
  }
}
