import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

@Processor('telegram:channel')
export class TelegramChannelConsumer {
  @Process('test')
  async test(job: Job<{ id: string }>) {
    const { id: _id } = job.data;
  }
}
