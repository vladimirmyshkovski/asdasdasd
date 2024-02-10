import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { TelegramAuthenticationClientProvider } from '../providers/client.provider';
import { TelegramAppDatabaseProvider } from '../../app/providers/db.provider';

@Processor('telegram:auth')
export class TelegramAuthenticationConsumer {
  constructor(
    private readonly database: TelegramAppDatabaseProvider,
    private readonly client: TelegramAuthenticationClientProvider,
  ) {}

  @Process('sendCode')
  async sendCode(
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
      const { session } = await this.client.create({ ...job.data, id });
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

  @Process('verifyCode')
  async verifyCode(job: Job<{ id: string; code: string }>) {
    console.log('job', job);
    console.log('job.data', job.data);
    await this.client.verify(job.data);
    return job;
  }
}
