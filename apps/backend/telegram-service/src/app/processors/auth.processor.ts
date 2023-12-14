import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { TelegramAppClientProvider } from '../providers/client.provider';
import { TelegramAppDatabaseProvider } from '../providers/db.provider';

@Processor('telegram:auth')
export class TelegramAppAuthenticationProcessor {
  constructor(
    private readonly database: TelegramAppDatabaseProvider,
    private readonly client: TelegramAppClientProvider,
  ) {}

  @Process('add')
  async add(
    job: Job<{
      id: string;
      phone: string;
      password: string;
      apiId: string;
      apiHash: string;
    }>,
  ) {
    const { id } = job.data;
    const { session } = await this.client.create({ ...job.data, id });
    await this.database.updateTelegramAppById({
      id,
      password: '',
      sessionString: session, // `${credentials.sessionString}`,
      phoneCodeHash: '',
    });
  }

  @Process('verify')
  async verify(job: Job<{ id: string; code: string }>) {
    const { sent } = await this.client.verify(job.data);
    console.log('sent', sent);
  }
}
