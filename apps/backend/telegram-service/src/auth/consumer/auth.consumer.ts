import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { TelegramAuthenticationClientProvider } from '../provider';
import { TelegramAppDatabaseProvider } from '../../app/provider';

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
    console.log('id in telegram:auth.sendCode', id);
    if (id) {
      try {
        const { session } = await this.client.getSession({ ...job.data, id });
        console.log('session', session);
        await this.database.updateTelegramAppById({
          id,
          password: '',
          sessionString: session,
          phoneCodeHash: '',
        });
        await job.moveToCompleted();
        return job;
      } catch (error) {
        if (error instanceof Error) {
          if (error.message === 'Flood 2') {
            console.log('Gotcha!!!');
          }
        }
        await job.moveToFailed(error.message);
      }
    }
  }

  @Process('verifyCode')
  async verifyCode(job: Job<{ id: string; code: string }>) {
    const { id } = job.data;
    console.log('job in telegram:auth.verifyCode', job);
    console.log('job.data in telegram:auth.verifyCode consumer', job.data);
    try {
      const { verified } = await this.client.verify(job.data);
      console.log('verified', verified);
      const app = await this.database.getTelegramAppById({ id });
      if (app) {
        console.log('app', app);
        const updatedTelegramApp = await this.database.updateTelegramAppById({
          id,
          active: true,
        });
        console.log('updatedTelegramApp', updatedTelegramApp);
      }
      await job.moveToCompleted();
      return job;
    } catch (error) {
      await job.moveToFailed(error.message);
    }
  }
}
