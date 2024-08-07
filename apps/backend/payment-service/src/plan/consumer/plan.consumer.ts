import { Processor, Process } from '@nestjs/bull';

@Processor('payment:plan')
export class PaymentPlanConsumer {
  constructor() {}
}
