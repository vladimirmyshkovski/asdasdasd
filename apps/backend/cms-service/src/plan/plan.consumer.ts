import {
  Processor,
  OnQueueActive,
  OnQueueWaiting,
  OnQueueError,
  OnQueueCompleted,
} from '@nestjs/bull';
import { Job } from 'bull';
import { PlanService } from './plan.service';

@Processor('cms:plan')
export class PlanConsumer {
  constructor(private planService: PlanService) {}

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
