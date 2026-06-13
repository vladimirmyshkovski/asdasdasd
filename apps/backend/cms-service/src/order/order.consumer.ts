import {
  Processor,
  OnQueueActive,
  OnQueueWaiting,
  OnQueueError,
  OnQueueCompleted,
} from '@nestjs/bull';
import { Job } from 'bull';
import { PublicationActionOrderService } from './order.service';

@Processor('cms:order')
export class PublicationActionOrderConsumer {
  constructor(private orderService: PublicationActionOrderService) {}

  @OnQueueCompleted()
  onCompleted(job: Job) {
    console.log(
      `Completed job ${job.id} of type ${job.name} with data ${job.data}...`,
    );
  }

  @OnQueueActive()
  onActive(job: Job) {
    console.log(
      `Processing job ${job.id} of type ${job.name} with data ${job.data}...`,
    );
  }

  @OnQueueWaiting()
  onWaiting(job: Job) {
    console.log(
      `Waiting job ${job.id} of type ${job.name} with data ${job.data}...`,
    );
  }

  @OnQueueError()
  onError(job: Job) {
    console.error(
      `Error job ${job.id} of type ${job.name} with data ${job.data}...`,
    );
  }
}
