import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';

@Processor('telegram:channel')
export class TelegramChannelConsumer {
  constructor() {}

  @Process('test')
  async test(job: Job<{ id: string }>) {
    const { id } = job.data;
  }
}
