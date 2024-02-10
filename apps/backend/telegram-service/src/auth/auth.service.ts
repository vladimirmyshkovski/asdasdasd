import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './auth.logger';
import {
  SendCodeByAppIdInputDto,
  SendCodeByAppIdOutputDto,
  VerifyCodeByAppIdInputDto,
  VerifyCodeByAppIdOutputDto,
} from './dtos';
import { TelegramAuthenticationConsumer } from './processors';
import { TelegramAuthenticationProvider } from './providers';
import { TelegramAppDatabaseProvider } from '../app';
import { Queue } from 'bull';
import { InjectQueue } from '@nestjs/bull';

@Injectable()
export class TelegramAuthService {
  private readonly logger: LoggerService = logger;

  constructor(
    @InjectQueue('telegram:auth') private authQueue: Queue,
    private readonly appDatabase: TelegramAppDatabaseProvider,
  ) {}

  async sendCodeByAppId(
    input: SendCodeByAppIdInputDto,
  ): Promise<SendCodeByAppIdOutputDto> {
    try {
      const { id } = input;
      const app = await this.appDatabase.getTelegramAppById({ id });
      if (!app) {
        return { sent: false };
      }

      const job = await this.authQueue.add('sendCode', {
        id: input.id,
        ...app,
      });

      /*
      this.authQueue.on('completed', function (result: { id: string }) {
        console.log('result', result);
        if (result.id === job.id) {
          return result;
        }
      });
      const finished = await job.finished();
      console.log('finished', finished);
      */
      console.log('sendCode job', job);
      return { sent: true };
    } catch (error) {
      console.error('error', error);
      return { sent: false };
    }
  }

  async verifyCodeByAppId(
    input: VerifyCodeByAppIdInputDto,
  ): Promise<VerifyCodeByAppIdOutputDto> {
    try {
      const { id } = input;
      const app = await this.appDatabase.getTelegramAppById({ id });
      if (!app) {
        return { verified: false };
      }
      const job = await this.authQueue.add('verifyCode', {
        ...app,
        id: input.id,
      });
      console.log('verify job', job);
      return { verified: true };
    } catch (error) {
      console.error('error', error);
      return { verified: false };
    }
  }
}
