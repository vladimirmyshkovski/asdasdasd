import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { TelegramAuthenticationClientProvider } from '../provider';
import { TelegramAppDatabaseProvider } from '../../app/provider';
import { config } from '../../common';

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
      organizationId?: string;
      phone: string;
      password: string;
      apiId: number;
      apiHash: string;
      countryCode?: string;
    }>,
  ) {
    const { id, organizationId } = job.data;
    if (id) {
      try {
        const useProxy = config().proxy.enabled && Boolean(organizationId);
        const result = useProxy
          ? await this.client.getSessionWithProxy({
              id,
              organizationId: organizationId as string,
              apiId: job.data.apiId,
              apiHash: job.data.apiHash,
              phone: job.data.phone,
              password: job.data.password,
              countryCode: job.data.countryCode,
            })
          : await this.client.getSession({ ...job.data, id });
        await this.database.updateTelegramAppById({
          id,
          organizationId: organizationId ?? '',
          password: '',
          sessionString: result.session,
          phoneCodeHash: '',
        });
        await job.moveToCompleted();
        return job;
      } catch (error) {
        if (error instanceof Error) {
          if (error.message === 'Flood 2') {
          }
        }
        await job.moveToFailed(error.message);
      }
    }
  }

  @Process('verifyCode')
  async verifyCode(job: Job<{ id: string; code: string }>) {
    const { id } = job.data;
    try {
      const { verified: _verified } = await this.client.verify(job.data);
      const app = await this.database.getTelegramAppById({
        id,
        organizationId: '',
      });
      if (app) {
        const _updatedTelegramApp = await this.database.updateTelegramAppById({
          id,
          organizationId: '',
          active: true,
        });
      }
      await job.moveToCompleted();
      return job;
    } catch (error) {
      await job.moveToFailed(error.message);
    }
  }
}
