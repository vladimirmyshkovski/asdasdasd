import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';

@Processor('payment:invoice')
export class PaymentInvoiceConsumer {
  constructor() {}

  @Process('pay')
  async pay(
    job: Job<{
      id: string;
    }>,
  ) {
    const { id } = job.data;
    console.log('id', id);
    return job;
  }
}
