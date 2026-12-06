import { Queue } from 'bull';
import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './auth.logger';
import {
  SendCodeByAppIdInputDto,
  SendCodeByAppIdOutputDto,
  VerifyCodeByAppIdInputDto,
  VerifyCodeByAppIdOutputDto,
} from './dto';
import { TelegramAppDatabaseProvider } from '../app';
import { InjectQueue } from '@nestjs/bull';
import { authJobId } from '../common/utils/job-id';

@Injectable()
export class TelegramLegacyAuthService {
  private readonly logger: LoggerService = logger;

  constructor(
    @InjectQueue('telegram:auth') private authQueue: Queue,
    private readonly appDatabase: TelegramAppDatabaseProvider,
  ) {}

  async sendCodeByAppId(
    input: SendCodeByAppIdInputDto,
  ): Promise<SendCodeByAppIdOutputDto> {
    try {
      const { id, organizationId } = input;
      const app = await this.appDatabase.getTelegramAppById({
        id,
        organizationId,
      });
      if (!app) {
        return { sent: false };
      }

      await this.authQueue.add(
        'sendCode',
        {
          id: input.id,
          ...app,
        },
        {
          jobId: authJobId('sendCode', input.id),
          removeOnComplete: true,
        },
      );
      return { sent: true };
    } catch (error) {
      return { sent: false };
    }
  }

  async verifyCodeByAppId(
    input: VerifyCodeByAppIdInputDto,
  ): Promise<VerifyCodeByAppIdOutputDto> {
    try {
      const { id, code, organizationId } = input;
      const app = await this.appDatabase.getTelegramAppById({
        id,
        organizationId,
      });
      if (!app) {
        return { verified: false };
      }
      await this.authQueue.add(
        'verifyCode',
        {
          id,
          code,
          organizationId,
        },
        {
          jobId: authJobId('verifyCode', id, code),
          removeOnComplete: true,
        },
      );
      return { verified: true };
    } catch (error) {
      return { verified: false };
    }
  }
}
