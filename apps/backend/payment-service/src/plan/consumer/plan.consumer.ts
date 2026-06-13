import { Processor } from '@nestjs/bull';

@Processor('payment:plan')
export class PaymentPlanConsumer {
  constructor() {}
}
