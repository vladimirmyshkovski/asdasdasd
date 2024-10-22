import {
  Processor,
  Process,
  OnQueueActive,
  OnQueueWaiting,
  OnQueueError,
  OnQueueCompleted,
  OnQueueFailed,
} from '@nestjs/bull';
import type { Job } from 'bull';
import { PublicationService } from '../publication.service';

@Processor('cms:publication')
export class PublicationConsumer {
  constructor(private publicationService: PublicationService) {}

  @OnQueueCompleted()
  onCompleted(job: Job) {
    console.log(`Completed job ${job.id} of type ${job.name} with data `);
    console.log(job.data, '...');
    console.log('returnvalue', job.returnvalue);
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

  @OnQueueFailed()
  onFailed(job: Job, error: Error) {
    console.log(2);
    console.error(
      `Error job ${job.id} of type ${job.name} with error ${error}...`,
    );
  }

  @OnQueueError()
  onError(error: Error) {
    console.log(2);
    console.error(`Error in job ${error}...`);
  }

  @Process('publish')
  async publish(job: Job<{ id: string }>) {
    console.log('job.data', job.data);
    const data = await this.publicationService.publishPublicationById(job.data);
    console.log('data in PublicationConsumer.publish', data);
    return { ...data };
    // if (data.success) {
    //   return { ...data.success };
    // }
    // if (data.error) {
    //   return { ...data.error };
    // }
  }

  @Process('update')
  async update(job: Job<{ id: string }>) {
    return {
      ...job,
    };
  }

  @Process('unpublish')
  async unpublish(job: Job<{ id: string }>) {
    return {
      ...job,
    };
  }
}
