import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { TelegramLegacyAppAuthenticationProvider } from '../provider';
import { TelegramAppDatabaseProvider } from '../provider';

@Processor('telegram:auth')
export class TelegramAuthenticationConsumer {
  constructor(
    private readonly database: TelegramAppDatabaseProvider,
    private readonly client: TelegramLegacyAppAuthenticationProvider,
  ) {}

  @Process('sendCodeByAppId')
  async sendCodeByAppId(
    job: Job<{
      id: string;
      phone: string;
      password: string;
      apiId: number;
      apiHash: string;
    }>,
  ) {
    const { id } = job.data;
    console.log('id', id);
    if (id) {
      const { session } = await this.client.sendCodeByAppId({
        ...job.data,
        id,
      });
      console.log('session', session);
      await this.database.updateTelegramAppById({
        id,
        password: '',
        sessionString: session,
        phoneCodeHash: '',
      });
      return job;
    }
  }

  @Process('verifyCodeByAppId')
  async verifyCode(job: Job<{ id: string; code: string }>) {
    console.log('job', job);
    console.log('job.data', job.data);
    await this.client.verifyCodeByAppId(job.data);
    return job;
  }
}
